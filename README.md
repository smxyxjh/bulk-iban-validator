# Fastest Bulk IBAN Checksum Validator in Node

[![rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/smxyxjh/bulk-iban-validator/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/smxyxjh/bulk-iban-validator/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![make.fun](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)

Original entry for the make.fun bounty above.

## Run

```bash
node main.ts
```

Reads one candidate IBAN per line from `/input/<id>.in` and writes
`<CC> VALID` or `<CC> INVALID` (or `XX INVALID` when there are fewer
than two leading ASCII letters) per line to `/output/<id>.out`; with
no input files it falls back to stdin/stdout. Spaces are stripped and
letters uppercased first. An IBAN is valid iff its length is 15..34,
it matches `^[A-Z]{2}\d{2}[A-Z0-9]+$`, and the rearranged value
(first four characters moved to the end, A=10..Z=35) is congruent to
1 mod 97, computed incrementally without big integers. Node.js
standard library only.
