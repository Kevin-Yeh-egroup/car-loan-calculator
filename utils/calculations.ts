import type { BasicLoanData, LoanResult } from "@/types/loan"

export function calculateLoan(data: BasicLoanData): LoanResult {
  const loanAmount = Math.ceil(data.vehiclePrice - data.downPayment)
  const monthlyRate = data.annualRate / 100 / 12
  const totalMonths = data.loanYears * 12
  const totalUpfrontFees = Math.ceil(data.processingFee + data.insuranceFee + data.registrationFee)

  let monthlyPayment: number
  let totalInterest: number

  if (data.repaymentMethod === "本息平均攤還") {
    // Equal installment method
    if (monthlyRate === 0) {
      monthlyPayment = Math.ceil(loanAmount / totalMonths)
      totalInterest = Math.ceil(monthlyPayment * totalMonths - loanAmount)
    } else {
      const rawMonthlyPayment =
        (loanAmount * (monthlyRate * Math.pow(1 + monthlyRate, totalMonths))) /
        (Math.pow(1 + monthlyRate, totalMonths) - 1)
      monthlyPayment = Math.ceil(rawMonthlyPayment)
      totalInterest = Math.ceil(monthlyPayment * totalMonths - loanAmount)
    }
  } else {
    // Equal principal method
    const monthlyPrincipal = Math.ceil(loanAmount / totalMonths)
    totalInterest = 0
    for (let i = 0; i < totalMonths; i++) {
      const remainingPrincipal = loanAmount - monthlyPrincipal * i
      totalInterest += remainingPrincipal * monthlyRate
    }
    totalInterest = Math.ceil(totalInterest)
    monthlyPayment = Math.ceil(monthlyPrincipal + loanAmount * monthlyRate) // First month payment
  }

  const totalPayment = Math.ceil(monthlyPayment * totalMonths)
  const actualAmount = Math.ceil(loanAmount - totalUpfrontFees)
  const totalCost = Math.ceil(totalPayment + totalUpfrontFees)

  // APR calculation (keep original precision for percentage)
  const averageAnnualCost = (totalCost - loanAmount) / data.loanYears
  const apr = actualAmount > 0 ? (averageAnnualCost / actualAmount) * 100 : 0

  return {
    loanAmount,
    monthlyPayment,
    totalInterest,
    totalCost,
    actualAmount,
    apr,
    totalUpfrontFees,
  }
}

export function formatCurrency(amount: number): string {
  return `NT$${Math.ceil(amount).toLocaleString("zh-TW")}`
}

export function formatPercentage(rate: number): string {
  return `${rate.toFixed(2)}%`
}

export function calculateRemainingBalance(
  loanAmount: number,
  monthlyPayment: number,
  monthlyRate: number,
  monthsPaid: number,
  repaymentMethod: string,
): number {
  let remainingBalance: number

  if (repaymentMethod === "本息平均攤還") {
    if (monthlyRate === 0) {
      remainingBalance = loanAmount - (loanAmount / (loanAmount / monthlyPayment)) * monthsPaid
    } else {
      remainingBalance =
        loanAmount * Math.pow(1 + monthlyRate, monthsPaid) -
        monthlyPayment * ((Math.pow(1 + monthlyRate, monthsPaid) - 1) / monthlyRate)
    }
  } else {
    const totalMonths = Math.ceil(loanAmount / monthlyPayment)
    const monthlyPrincipal = Math.ceil(loanAmount / totalMonths)
    remainingBalance = loanAmount - monthlyPrincipal * monthsPaid
  }

  return Math.ceil(Math.max(0, remainingBalance))
}
