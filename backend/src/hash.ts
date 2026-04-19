import { keccak256, toUtf8Bytes } from "ethers";

// Normalization rules (we confirmed):
// - year is string
// - studentAddress is lowercase
// - trim strings
export function canonicalCredentialString(input: {
  credentialId: number;
  studentAddress: string;
  name: string;
  course: string;
  university: string;
  year: string;
  grade: string;
}) {
  const credentialId = input.credentialId;
  const studentAddress = input.studentAddress.trim().toLowerCase();

  const name = input.name.trim();
  const course = input.course.trim();
  const university = input.university.trim();
  const year = input.year.trim();
  const grade = input.grade.trim();

  return `${credentialId}|${studentAddress}|${name}|${course}|${university}|${year}|${grade}`;
}

export function metadataHashBytes32(canonical: string) {
  return keccak256(toUtf8Bytes(canonical)); // returns 0x... bytes32
}
