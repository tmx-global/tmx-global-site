// Published TMX figures, in one place. Columns run Black, Gold, Signature, Core.
export const COLS = ["Black", "Gold", "Signature", "Core"];
export const LIMITS = { Core: 10, Signature: 25, Gold: 50, Black: 250 }, PRICE = { Core: "$75", Signature: "$250", Gold: "$500", Black: "$1,000" };
export const ROWS = `E-wallet monthly fee|$2.75|$3.00|$3.25|$3.25
E-wallet activation and KYC, one time|$4.00|$4.75|$5.00|$5.50
Digital asset wallet|$0.85|$0.90|$1.00|$1.15
E-wallet to digital assets|$4.00 + 1.00%|$5.00 + 1.10%|$5.00 + 1.25%|$5.00 + 1.35%
Transfer to another member|$0.75|$0.90|$1.00|$1.50
Load card|2.80%, min $2.50|2.90%, min $3.00|3.00%, min $3.00|4.00%, min $3.00
Unload card|2.00%|2.50%|3.00%|3.25%
ATM withdrawal|1.50%|1.75%|2.00%|2.25%
ATM balance inquiry|$1.00|$1.25|$1.50|$2.00
Card monthly fee|$3.25|$3.50|$3.50|$3.50
OTC desk|$35 + 2.50%|$40 + 2.50%|$50 + 2.60%|$60 + 2.65%`.split("\n").map((r) => r.split("|"));
export const TIERS = ["Core", "Signature", "Gold", "Black"] as const;
