import type { BasicLoanData, LoanResult } from "@/types/loan"

export function calculateLoan(data: BasicLoanData): LoanResult {
  const loanAmount = Math.max(0, Math.ceil(data.vehiclePrice - data.downPayment))
  const monthlyRate = data.annualRate / 100 / 12
  const totalMonths = data.loanYears * 12
  const totalUpfrontFees = Math.ceil(data.processingFee + data.insuranceFee + data.registrationFee)

  let monthlyPayment: number
  let totalInterest: number

  // 如果貸款金額為0，返回0值結果
  if (loanAmount === 0) {
    return {
      loanAmount: 0,
      monthlyPayment: 0,
      totalInterest: 0,
      totalCost: totalUpfrontFees,
      actualAmount: -totalUpfrontFees,
      apr: 0,
      totalUpfrontFees,
    }
  }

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

export function formatCurrencyInput(amount: number): string {
  return Math.ceil(amount).toLocaleString("zh-TW")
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

// 計算部分清償後的新月付金（期限不變）
export function calculateNewMonthlyPayment(
  remainingBalance: number,
  monthlyRate: number,
  remainingMonths: number,
): number {
  if (monthlyRate === 0) {
    return Math.ceil(remainingBalance / remainingMonths)
  }
  
  const rawMonthlyPayment =
    (remainingBalance * (monthlyRate * Math.pow(1 + monthlyRate, remainingMonths))) /
    (Math.pow(1 + monthlyRate, remainingMonths) - 1)
  
  return Math.ceil(rawMonthlyPayment)
}

// 計算部分清償後的新貸款期數（月付金不變）
export function calculateNewLoanTerm(
  remainingBalance: number,
  monthlyPayment: number,
  monthlyRate: number,
): number {
  if (monthlyRate === 0) {
    return Math.ceil(remainingBalance / monthlyPayment)
  }
  
  if (monthlyPayment <= remainingBalance * monthlyRate) {
    // 月付金不足以支付利息，無法還清
    return Infinity
  }
  
  const months = Math.log(1 + (remainingBalance * monthlyRate) / (monthlyPayment - remainingBalance * monthlyRate)) / Math.log(1 + monthlyRate)
  return Math.ceil(months)
}

// 計算月付金拆解（每月本金和利息）
export interface MonthlyBreakdown {
  month: number
  principal: number
  interest: number
  remainingBalance: number
}

export function calculateMonthlyBreakdown(
  loanAmount: number,
  monthlyPayment: number,
  monthlyRate: number,
  totalMonths: number,
  repaymentMethod: string,
  maxMonths: number = 12 // 預設顯示前12個月
): MonthlyBreakdown[] {
  const breakdown: MonthlyBreakdown[] = []
  let currentBalance = loanAmount
  
  if (repaymentMethod === "本息平均攤還") {
    // 本息平均攤還
    for (let month = 1; month <= Math.min(maxMonths, totalMonths); month++) {
      const interestPayment = Math.ceil(currentBalance * monthlyRate)
      const principalPayment = Math.ceil(monthlyPayment - interestPayment)
      currentBalance = Math.max(0, currentBalance - principalPayment)
      
      breakdown.push({
        month,
        principal: principalPayment,
        interest: interestPayment,
        remainingBalance: currentBalance
      })
    }
  } else {
    // 本金平均攤還
    const monthlyPrincipal = Math.ceil(loanAmount / totalMonths)
    
    for (let month = 1; month <= Math.min(maxMonths, totalMonths); month++) {
      const interestPayment = Math.ceil(currentBalance * monthlyRate)
      const principalPayment = Math.min(monthlyPrincipal, currentBalance)
      const totalPayment = principalPayment + interestPayment
      currentBalance = Math.max(0, currentBalance - principalPayment)
      
      breakdown.push({
        month,
        principal: principalPayment,
        interest: interestPayment,
        remainingBalance: currentBalance
      })
    }
  }
  
  return breakdown
}

// 計算還款完成日期
export function calculateCompletionDate(startDate: Date, totalMonths: number): Date {
  const completionDate = new Date(startDate)
  completionDate.setMonth(completionDate.getMonth() + totalMonths)
  return completionDate
}

// 計算指定期數後的剩餘貸款金額
export function calculateRemainingBalanceAtMonth(
  loanAmount: number,
  monthlyPayment: number,
  monthlyRate: number,
  monthsPaid: number,
  repaymentMethod: string
): number {
  return calculateRemainingBalance(loanAmount, monthlyPayment, monthlyRate, monthsPaid, repaymentMethod)
}
