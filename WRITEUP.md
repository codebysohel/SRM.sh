# SRM.sh | Sysadmin CTF walkthrough

**Spoilers ahead.** This is the solution guide for the three simulated incidents in Port Meridian. The player enters the calculated value at each terminal. The game awards a named flag after a correct answer.

## Mission

Restore the network at three checkpoints. The two-minute target leaves roughly 32 seconds per puzzle after three 7.5-second drives. Missing a gate only affects the bonus score. Use the arrow keys, A and D, or the steering buttons. Players who prefer to skip driving can select Reduced motion in Settings.

Relay offers three clues per checkpoint. Asking for the complete solution marks the run as assisted. The timer pauses during chat, in Settings and while the tab is hidden. Overtime still permits completion.

## 01 · Docklands | The access ledger

**Goal** — Determine the effective permission digit for Ari, Sol, Jin and Noa, in that order.

```text
owner ari    group dock    mask r-x
user::rwx    user:sol:rw-
group::r--   group:ops:-wx    other::---
```

Read contributes 4, write contributes 2 and execute contributes 1. The mask limits the named user and group entries. It does not limit the file owner or the other entry. Evaluate the three bits independently as requested.

| Account | Entry used | Effective rights | Digit |
|---|---|---|---|
| Ari | File owner | rwx | 7 |
| Sol | Named user rw- limited by r-x | r-- | 4 |
| Jin | Matching dock and ops groups, limited by r-x | r-x | 5 |
| Noa | No matching user or group | --- | 0 |

Sol also belongs to both groups. The named user entry takes precedence, so the groups cannot add execute permission to Sol’s result.

**Submit `7450` to capture `FLAG{DOCK}`.**

## 02 · Cold Storage | Ghost blocks

**Goal** — A backup needs 31 GiB. Starting with 5 GiB free, retire the fewest snapshots in oldest-first order. C is protected.

| Snapshot | Inodes | What changes when retired |
|---|---|---|
| A | 11, 12, 13 | Only 11 releases space. B links to 12 and a reader holds 13 open. |
| B | 12, 14, 15 | After A, inodes 12 and 14 are released. C still links to 15. |
| C | 15, 16 | Retained. Both inodes stay allocated. |

1. Retire A. Inode 11 adds 8 GiB, leaving 13 GiB free. One snapshot is insufficient.
2. Retire B. Inodes 12 and 14 add 11 and 9 GiB. The total is now 5 + 8 + 11 + 9 = 33 GiB.
3. Leave the 17 GiB associated with inode 13 out of the calculation. Its open handle keeps the data allocated even after its last directory entry disappears.

**Submit `2-33` to capture `FLAG{VAULT}`.** The first number counts retired snapshots. The second is total free GiB.

## 03 · Skyline Exchange | Split horizon

**Goal** — Identify the outgoing interface for four packets using the supplied IPv4 table.

Choose the most specific matching prefix. Compare metrics only between equal-length matches in this table. The /20 spans third octets 32 through 47. The /22 covers 40 through 43. The /25 begins at 10.24.42.128.

| Packet | Destination | Selected route | Exit |
|---|---|---|---|
| 01 | 10.24.47.9 | 10.24.32.0/20 | B |
| 02 | 10.24.42.127 | 10.24.40.0/22 | C |
| 03 | 10.24.42.130 | 10.24.42.128/25 | E |
| 04 | 10.24.48.5 | 10.24.0.0/16 | A |

Packet 02 is one address below the /25. Packet 03 matches two /25 routes, so E wins with metric 15 over D at 80. The broad /16 has metric 1 but wins only for the fourth packet.

**Submit `BCEA` to capture `FLAG{UPLINK}`.**

## Completion

The last correct submission immediately starts the SRM.sh completion sequence. The supplied CTFd artwork appears with the score and a progress line. The browser opens the copied website automatically. Reduced motion shortens the transition. The visible link also opens the destination directly.

This is a client-side training game with fictional data. The artwork is a visual reference. There is no CTFd server, user registration, remote terminal or competitive scoreboard. The answers and website are publicly accessible in a static deployment.
