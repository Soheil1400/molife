-- Installments remain pending until the user explicitly confirms payment.
ALTER TABLE "Transaction" ADD COLUMN "loanPaidAt" TIMESTAMP(3),
ADD COLUMN "loanDueDate" TIMESTAMP(3);
