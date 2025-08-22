export interface BasicLoanData {
  loanType: string
  vehiclePrice: number
  downPayment: number
  annualRate: number
  loanYears: number
  customYears: number
  repaymentMethod: string
  processingFee: number
  insuranceFee: number
  registrationFee: number
  penaltyRate: number
}

export interface LoanResult {
  loanAmount: number
  monthlyPayment: number
  totalInterest: number
  totalCost: number
  actualAmount: number
  apr: number
  totalUpfrontFees: number
}

export interface EarlyRepaymentData {
  prepaymentYear: number
  prepaymentMethod: string
  prepaymentAmount: number
}

export interface SecondMortgageData {
  monthlyPayment: number
  loanAmount: number
  processingFee: number
  appraisalFee: number
  cancellationFee: number
  penaltyFee: number
  insuranceFee: number
  loanStartDate: string
  loanMonths: number
  existingLoanBalance: number
  repaymentMethod: string
  periodCalculationMethod: string // 新增：期數計算方式
}
