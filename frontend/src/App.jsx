import { useState } from "react";
import { ethers } from "ethers";
import { CONTRACT_ABI, CONTRACT_ADDRESS } from "./contract";

const SEPOLIA_CHAIN_ID_DEC = 11155111;

export default function App() {
  const [status, setStatus] = useState("");

  // read info
  const [issuer, setIssuer] = useState("");

  // issue form
  const [student, setStudent] = useState("");
  const [metadataText, setMetadataText] = useState(""); // we will hash this to bytes32
  const [lastIssuedId, setLastIssuedId] = useState("");

  // revoke form
  const [revokeId, setRevokeId] = useState("");

  // verify form/result
  const [credentialId, setCredentialId] = useState("");
  const [result, setResult] = useState(null);

  function requireMetaMask() {
    if (!window.ethereum)
      throw new Error("MetaMask not detected. Install the MetaMask extension.");
  }

  async function getProvider() {
    requireMetaMask();
    const provider = new ethers.BrowserProvider(window.ethereum);
    const network = await provider.getNetwork();
    if (Number(network.chainId) !== SEPOLIA_CHAIN_ID_DEC) {
      throw new Error(
        "Please switch MetaMask network to Sepolia and try again.",
      );
    }
    return provider;
  }

  async function connectAndLoadIssuer() {
    setStatus("");
    setIssuer("");
    try {
      requireMetaMask();
      await window.ethereum.request({ method: "eth_requestAccounts" });

      const provider = await getProvider();
      const contract = new ethers.Contract(
        CONTRACT_ADDRESS,
        CONTRACT_ABI,
        provider,
      );

      const issuerAddr = await contract.issuer();
      setIssuer(issuerAddr);
      setStatus("Connected to Sepolia + loaded issuer().");
    } catch (e) {
      setStatus(e?.message || String(e));
    }
  }

  async function issueCredential() {
    setStatus("");
    setLastIssuedId("");
    try {
      if (!ethers.isAddress(student)) {
        throw new Error(
          "Student address is invalid. It must be a 0x... address.",
        );
      }
      if (!metadataText.trim()) {
        throw new Error(
          'Metadata text is empty. Example: "Alice|B.Tech|2026".',
        );
      }

      await window.ethereum.request({ method: "eth_requestAccounts" });

      const provider = await getProvider();
      const signer = await provider.getSigner();
      const contract = new ethers.Contract(
        CONTRACT_ADDRESS,
        CONTRACT_ABI,
        signer,
      );

      // Convert your metadata string into bytes32 (keccak256 hash)
      const metadataHash = ethers.keccak256(ethers.toUtf8Bytes(metadataText));

      setStatus(
        "Sending transaction: issueCredential(...) — confirm in MetaMask…",
      );
      const tx = await contract.issueCredential(student, metadataHash);

      setStatus(`Tx sent: ${tx.hash}. Waiting for confirmation…`);
      const receipt = await tx.wait();

      // Parse credentialId from CredentialIssued event
      let issuedId = "";
      for (const log of receipt.logs) {
        try {
          const parsed = contract.interface.parseLog(log);
          if (parsed?.name === "CredentialIssued") {
            issuedId = parsed.args.credentialId.toString();
            break;
          }
        } catch {
          // ignore non-matching logs
        }
      }

      if (issuedId) {
        setLastIssuedId(issuedId);
        setCredentialId(issuedId); // auto-fill verify box
        setStatus(`Issued credential successfully. credentialId = ${issuedId}`);
      } else {
        setStatus(
          "Issued credential successfully (could not parse credentialId from logs).",
        );
      }
    } catch (e) {
      setStatus(e?.message || String(e));
    }
  }

  async function revokeCredential() {
    setStatus("");
    try {
      if (!revokeId.trim()) throw new Error("Enter a credentialId to revoke.");
      await window.ethereum.request({ method: "eth_requestAccounts" });

      const provider = await getProvider();
      const signer = await provider.getSigner();
      const contract = new ethers.Contract(
        CONTRACT_ADDRESS,
        CONTRACT_ABI,
        signer,
      );

      setStatus(
        "Sending transaction: revokeCredential(...) — confirm in MetaMask…",
      );
      const tx = await contract.revokeCredential(BigInt(revokeId));

      setStatus(`Tx sent: ${tx.hash}. Waiting for confirmation…`);
      await tx.wait();

      setStatus(`Revoked credentialId ${revokeId} successfully.`);
      setCredentialId(revokeId); // auto-fill verify box
    } catch (e) {
      setStatus(e?.message || String(e));
    }
  }

  async function verifyCredential() {
    setStatus("");
    setResult(null);
    try {
      const provider = await getProvider();
      const contract = new ethers.Contract(
        CONTRACT_ADDRESS,
        CONTRACT_ABI,
        provider,
      );

      const id = BigInt(credentialId);
      const [exists, revoked, studentAddr, metadataHash, issuedAt] =
        await contract.verifyCredential(id);

      setResult({
        exists,
        revoked,
        student: studentAddr,
        metadataHash,
        issuedAt: Number(issuedAt),
      });
      setStatus("verifyCredential() call completed.");
    } catch (e) {
      setStatus(e?.message || String(e));
    }
  }

  return (
    <div style={{ fontFamily: "system-ui", padding: 24, maxWidth: 900 }}>
      <h2>BACIP Mini — Sepolia Credential dApp</h2>
      <p>
        <b>Contract (Sepolia):</b> {CONTRACT_ADDRESS}
      </p>

      <button onClick={connectAndLoadIssuer} style={{ padding: "10px 14px" }}>
        Connect MetaMask + Load issuer()
      </button>

      {issuer && (
        <p>
          <b>issuer():</b> {issuer}
        </p>
      )}

      <hr style={{ margin: "18px 0" }} />

      <h3>Issue Credential (writes to chain)</h3>
      <p style={{ marginTop: 0, color: "#444" }}>
        Calls <code>issueCredential(student, metadataHash)</code>. We compute{" "}
        <code>metadataHash</code> as keccak256(UTF-8(metadataText)) so it fits
        into <code>bytes32</code>.
      </p>

      <div style={{ display: "grid", gap: 10 }}>
        <input
          value={student}
          onChange={(e) => setStudent(e.target.value)}
          placeholder="Student address (0x...)"
          style={{ padding: 10 }}
        />
        <input
          value={metadataText}
          onChange={(e) => setMetadataText(e.target.value)}
          placeholder='Metadata text (example: "Alice|B.Tech|2026")'
          style={{ padding: 10 }}
        />

        <button
          onClick={issueCredential}
          style={{ padding: "10px 14px", width: 220 }}
        >
          Issue Credential
        </button>

        {lastIssuedId && (
          <div>
            <b>Last issued credentialId:</b> {lastIssuedId}
          </div>
        )}
      </div>

      <hr style={{ margin: "18px 0" }} />

      <h3>Revoke Credential (writes to chain)</h3>
      <p style={{ marginTop: 0, color: "#444" }}>
        Calls <code>revokeCredential(credentialId)</code>. After revocation,
        verification should show <code>revoked: true</code>.
      </p>

      <div style={{ display: "flex", gap: 12 }}>
        <input
          value={revokeId}
          onChange={(e) => setRevokeId(e.target.value)}
          placeholder="Credential ID to revoke (e.g., 1)"
          style={{ padding: 10, flex: 1 }}
        />
        <button onClick={revokeCredential} style={{ padding: "10px 14px" }}>
          Revoke
        </button>
      </div>

      <hr style={{ margin: "18px 0" }} />

      <h3>Verify Credential (reads from chain)</h3>
      <div style={{ display: "flex", gap: 12 }}>
        <input
          value={credentialId}
          onChange={(e) => setCredentialId(e.target.value)}
          placeholder="Credential ID (e.g., 1)"
          style={{ padding: 10, flex: 1 }}
        />
        <button onClick={verifyCredential} style={{ padding: "10px 14px" }}>
          Verify
        </button>
      </div>

      {status && (
        <p style={{ marginTop: 12 }}>
          <b>Status:</b> {status}
        </p>
      )}

      {result && (
        <div
          style={{
            marginTop: 12,
            padding: 12,
            border: "1px solid #ddd",
            borderRadius: 8,
          }}
        >
          <div>
            <b>exists:</b> {String(result.exists)}
          </div>
          <div>
            <b>revoked:</b> {String(result.revoked)}
          </div>
          <div>
            <b>student:</b> {result.student}
          </div>
          <div>
            <b>metadataHash:</b> {result.metadataHash}
          </div>
          <div>
            <b>issuedAt (unix):</b> {result.issuedAt}
          </div>
        </div>
      )}
    </div>
  );
}
