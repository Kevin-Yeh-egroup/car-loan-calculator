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
    vehiclePrice: 0,
    downPayment: 0,
    annualRate: 0,
    loanYears: 5,
    customYears: 5,
    repaymentMethod: "本息平均攤還",
    processingFee: 0,
    insuranceFee: 0,
    registrationFee: 0,
    penaltyRate: 0,
  })

  const tabs = [
    { id: "basic", label: "基本試算" },
    { id: "early-repayment", label: "提前還款試算" },
    { id: "second-mortgage", label: "車輛增貸試算" },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-lg border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <div className="text-2xl font-bold text-blue-600">🚗</div>
              <h1 className="text-xl font-bold text-gray-900">車貸計算器</h1>
            </div>
            <div className="text-sm text-gray-500">
              專業車貸試算工具
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-6 border-b-3 font-medium text-sm transition-all duration-200 ${
                  activeTab === tab.id
                    ? "border-blue-500 text-blue-600 bg-blue-50 rounded-t-lg"
                    : "border-transparent text-gray-600 hover:text-blue-600 hover:bg-blue-25 hover:border-blue-200 rounded-t-lg"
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
      <footer className="bg-white border-t border-gray-200 mt-16 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">免責聲明</h3>
              <div className="text-gray-600 text-sm space-y-2">
                <p>• 本計算器僅供參考，實際貸款條件請以金融機構核定為準</p>
                <p>• 建議您向銀行或融資公司確認詳細的貸款條件與費用</p>
                <p>• 請審慎評估自身還款能力，避免過度負債</p>
              </div>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">使用說明</h3>
              <div className="text-gray-600 text-sm space-y-2">
                <p>• 支援千分位符號顯示，輸入更直觀</p>
                <p>• 提供月付金拆解和剩餘本金追蹤</p>
                <p>• 包含提前還款和車輛增貸試算</p>
                <p>• 內建銀行利率參考和頭期款計算機</p>
              </div>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-gray-200">
            <div className="text-center text-sm text-gray-500">
              © 2024 車貸計算器 - 專業車貸試算工具
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
