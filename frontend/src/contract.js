export const CONTRACT_ADDRESS = "0x29292dAd5239963deABE752A8881C384A894C07c";

export const CONTRACT_ABI = [
  { inputs: [], stateMutability: "nonpayable", type: "constructor" },
  {
    anonymous: false,
    inputs: [
      {
        indexed: true,
        internalType: "uint256",
        name: "credentialId",
        type: "uint256",
      },
      {
        indexed: true,
        internalType: "address",
        name: "student",
        type: "address",
      },
      {
        indexed: false,
        internalType: "bytes32",
        name: "metadataHash",
        type: "bytes32",
      },
      {
        indexed: false,
        internalType: "uint256",
        name: "issuedAt",
        type: "uint256",
      },
    ],
    name: "CredentialIssued",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      {
        indexed: true,
        internalType: "uint256",
        name: "credentialId",
        type: "uint256",
      },
      {
        indexed: false,
        internalType: "uint256",
        name: "revokedAt",
        type: "uint256",
      },
    ],
    name: "CredentialRevoked",
    type: "event",
  },
  {
    inputs: [
      { internalType: "address", name: "student", type: "address" },
      { internalType: "bytes32", name: "metadataHash", type: "bytes32" },
    ],
    name: "issueCredential",
    outputs: [
      { internalType: "uint256", name: "credentialId", type: "uint256" },
    ],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      { internalType: "uint256", name: "credentialId", type: "uint256" },
    ],
    name: "revokeCredential",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [],
    name: "issuer",
    outputs: [{ internalType: "address", name: "", type: "address" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "nextCredentialId",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "owner",
    outputs: [{ internalType: "address", name: "", type: "address" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      { internalType: "uint256", name: "credentialId", type: "uint256" },
    ],
    name: "verifyCredential",
    outputs: [
      { internalType: "bool", name: "exists", type: "bool" },
      { internalType: "bool", name: "revoked", type: "bool" },
      { internalType: "address", name: "student", type: "address" },
      { internalType: "bytes32", name: "metadataHash", type: "bytes32" },
      { internalType: "uint256", name: "issuedAt", type: "uint256" },
    ],
    stateMutability: "view",
    type: "function",
  },
];
