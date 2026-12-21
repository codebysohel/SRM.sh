// Fictional read-only exercises. No commands are executed.
export const legs=['Docklands','Cold Storage','Skyline Exchange','Meridian Tower'];
export const cases=[
 {
 title:'The access ledger',type:'Linux / POSIX ACL',
 prompt:'The dock controller lost its permission map. Recover the effective rwx digit for each account in order. Test each permission bit independently.',
 log:`file: gate.log       owner: ari
group: dock          ACL mask: r-x

user::rwx            group::r--
user:sol:rw-         group:ops:-wx
other::---

ari  owner           sol  ops,dock
jin  dock,ops        noa  guest`,
 format:'ari · sol · jin · noa   /   four octal digits',
 answer:'7450', flag:'DOCK',
 hints:[
 'Read, write and execute are worth 4, 2 and 1. The owner entry and other entry are outside the mask.',
 'A named user takes priority over groups. Apply r-x to Sol’s rw-. For Jin, combine the matching groups bit by bit before applying the mask.',
 'Ari keeps rwx. Sol keeps only read. Jin keeps read and execute. Noa has no permissions.'
 ],
 explain:'7450. Ari gets 7 as owner. Sol’s named entry is masked to 4. Jin’s matching groups supply rwx, masked to 5. Noa falls through to 0.'
 },
 {
 title:'Ghost blocks',type:'Storage / snapshot retention',
 prompt:'A backup needs 31 GiB free. Retire the fewest snapshots, oldest first. Report the number retired and total free space immediately afterward. The open handle stays open.',
 log:`AVAILABLE   5 GiB     OLDEST → NEWEST
snap A      11  12  13
snap B      12  14  15
snap C      15  16     [protected]

inode       11  12  13  14  15  16
size GiB     8  11  17   9  10   6
open fd     inode 13 (reader)
Hard links only. No other references.`,
 format:'count-freeGiB   /   example 1-18',
 answer:'2-33',flag:'VAULT',
 hints:[
 'Repeated inode numbers are hard links to the same data. A block is free only after its last link and open handle disappear.',
 'A alone frees only inode 11. Inode 12 also belongs to B. The reader pins 13 regardless of the link count.',
 'After retiring A and B, only 11, 12 and 14 become free. Add their sizes to the original 5 GiB.'
 ],
 explain:'2-33. Removing A and B frees 8 + 11 + 9 GiB. Add 5 already available. Inode 13 remains open and C still references 15.'
 },
 {
 title:'Split horizon',type:'Networking / route selection',
 prompt:'Four telemetry packets must reach the tower. Determine the egress letter for each destination in order. All routes are in a single active IPv4 table.',
 log:`prefix                metric   exit
10.24.0.0/16              1     A
10.24.32.0/20            20     B
10.24.40.0/22            90     C
10.24.42.128/25          80     D
10.24.42.128/25          15     E

01  10.24.47.9     02  10.24.42.127
03  10.24.42.130   04  10.24.48.5`,
 format:'Four exit letters in packet order',
 answer:'BCEA',flag:'UPLINK',
 hints:[
 'Choose the longest matching prefix first. Lower metric wins only when matching prefixes tie.',
 'The /20 covers third octets 32–47. The /22 narrows that to 40–43. The /25 covers only 42.128–42.255.',
 'Packet 1 uses /20. Packet 2 falls just below the /25. Packet 3 uses the lower metric /25. Packet 4 leaves the /20.'
 ],
 explain:'BCEA. The winning prefixes are /20, /22, /25 and /16. E beats D on metric only after both match the same /25.'
 }
];
