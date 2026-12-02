// Transaction types that bring money into a wallet; every other type takes money out
const INCOMING = ['Deposit', 'Disbursement', 'Repayment Received', 'Refund'];

export const isIncoming = (tx) => INCOMING.includes(tx.type);
