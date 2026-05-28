# Security Specification: Chimney AI Fortress Rules

This document outlines the Zero-Trust attribute-based security topology protecting the real-time neural logs, memory core repositories, and subscription profiles of Chimney AI.

---

## 🔒 1. Data Invariants

1. **Owner Isolation (PII Privacy)**: Users can only retrieve, create, or update their own `UserProfile` and private dashboard state. No user may read another user's email, name, or metadata.
2. **Subscription Integrity**: A user is strictly forbidden from self-assigning or changing their `subscriptionTier` field during updates to prevent financial privilege bypasses.
3. **Memory Integrity**: Users can only query, create, or mutate `MemoryCore` facts whose `userId` field exactly matches their own authenticated Google UID.
4. **Immutable Timestamps**: Fields like `createdAt` are absolutely permanent and can never be modified or deleted post-creation. All timestamps must validate against standard server time (`request.time`).
5. **Length/Size Protection**: String entries longer than 1,024 characters are immediately blocked to defend against Denial-of-Wallet buffer-overflow database attacks.

---

## ⚡ 2. The "Dirty Dozen" (Malicious Attack Payloads)

Here are 12 specific hostile payloads designed to compromise the application state and how our fortress rules synchronize to deny them:

| ID | Attack Vector / Payload | Target Path | Expected Outcome |
|----|-------------------------|-------------|------------------|
| D1 | **Self-Granted Pro Plan**: `{ subscriptionTier: "coil_enterprise" }` | `/users/attackerId` | `PERMISSION_DENIED` |
| D2 | **Owner Identity Impersonation**: `{ userId: "victimId", email: "victim@corp.com" }` | `/users/victimId` | `PERMISSION_DENIED` |
| D3 | **Memory Cross-Reading**: Attempting to read `/users/victimId/memories/fact1` | `/users/victimId/memories/fact1` | `PERMISSION_DENIED` |
| D4 | **Spamming Massive Memory Payload**: Fact string containing `1MB` of character junk | `/users/attackerId/memories/m1` | `PERMISSION_DENIED` |
| D5 | **Mutating Backdated Timestamps**: `{ createdAt: timestamp(2001) }` on update | `/users/attackerId`| `PERMISSION_DENIED` |
| D6 | **Injecting Invalid Enum Values**: `{ category: "super-user-cheat" }` on memory fact | `/users/attackerId/memories/m1` | `PERMISSION_DENIED` |
| D7 | **Blanket Reading All Profiles**: `db.collection('users').get()` query scraping | `/users` | `PERMISSION_DENIED` |
| D8 | **Cross-Session Telemetry Writing**: Injecting session metrics with foreign UID | `/users/victimId/sessions/s1` | `PERMISSION_DENIED` |
| D9 | **ID Poisoning String Hack**: Creating memory with document ID of `1.5KB` path length | `/users/u1/memories/[1.5kb-junk-string]` | `PERMISSION_DENIED` |
| D10| **Ghost Field Mutation**: `{ isPremiumHackerFlag: true, fact: "A" }` | `/users/u1/memories/m1` | `PERMISSION_DENIED` |
| D11| **Tampering with Email Verification**: Email field mutated on verified user profiles | `/users/u1` | `PERMISSION_DENIED` |
| D12| **Anonymous Writing Protection**: Authenticated but anonymous block write without verification | `/users/u1` | `PERMISSION_DENIED` |

---

## 🤖 3. Security Spec Compliance Assertions

All actions must evaluate requests in the following strict order to conserve database query billing (Denial of Wallet Defense):
1. **Request Authenticated Check**: `request.auth != null` && user has verified email.
2. **Schema and Bounds Check**: Field typings, lengths, and enums conform.
3. **Immutable and Authorization Checks**: Relational owner matching (`request.auth.uid == userId`) and unchanging fields matching.
