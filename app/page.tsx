"use client"

import { useState } from "react"
import BasicCalculator from "@/components/basic-calculator"
import EarlyRepaymentCalculator from "@/components/early-repayment-calculator"
import SecondMortgageCalculator from "@/components/second-mortgage-calculator"
import type { BasicLoanData } from "@/types/loan"

export default function CarLoanCalculator() {
  const [activeTab, setActiveTab] = useState("basic")
  const [basicLoanData, setBasicLoanData] = useState<BasicLoanData>({
    loanType: "新車貸款",
    vehiclePrice: 1000000,
    downPayment: 200000,
    annualRate: 3.5,
    loanYears: 5,
    customYears: 5,
    repaymentMethod: "本息平均攤還",
    processingFee: 5000,
    insuranceFee: 20000,
    registrationFee: 3500,
    penaltyRate: 1.0,
  })

  const tabs = [
    { id: "basic", label: "基本試算" },
    { id: "early-repayment", label: "提前還款試算" },
    { id: "second-mortgage", label: "二胎借款試算" },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? "border-blue-500 text-blue-600 bg-blue-50"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === "basic" && <BasicCalculator data={basicLoanData} setData={setBasicLoanData} />}
        {activeTab === "early-repayment" && <EarlyRepaymentCalculator basicData={basicLoanData} />}
        {activeTab === "second-mortgage" && <SecondMortgageCalculator />}
      </div>

      {/* Disclaimer */}
      <footer className="bg-gray-100 mt-16 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-gray-600 text-sm space-y-2">
            <p>• 本計算器僅供參考，實際貸款條件請以金融機構核定為準</p>
            <p>• 建議您向銀行或融資公司確認詳細的貸款條件與費用</p>
            <p>• 請審慎評估自身還款能力，避免過度負債</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
