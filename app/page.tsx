"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight } from "lucide-react"

const calibrationSteps = [
  {
    id: 1,
    title: "시선 캘리브레이션",
    description: "화면의 캐릭터가 커서를 따라다닙니다. 시선을 맞춰보세요.",
    splineUrl: "https://my.spline.design/cutecomputerfollowcursor-EAFrQ5nqOIutDFlrc9fr4IWZ/",
  },
  {
    id: 2,
    title: "두더지 게임",
    description: "나타나는 도둑을 잡아보세요!",
    splineUrl: "https://my.spline.design/gamewhacathief-UQ5bXD9F9PNs6wVfwPoLxvgR/",
  },
  {
    id: 3,
    title: "볼링 게임",
    description: "볼링공을 굴려 핀을 쓰러뜨려보세요.",
    splineUrl: "https://my.spline.design/splinebowling-6mN3TcPhiMmufr2OiBlkTWgK/",
  },
  {
    id: 4,
    title: "워크 스페이스",
    description: "작업 공간을 탐색해보세요.",
    splineUrl: "https://my.spline.design/splinebowling-6mN3TcPhiMmufr2OiBlkTWgK/",
  },
]

export default function CalibrationPage() {
  const [currentStep, setCurrentStep] = useState(0)

  const goToPrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const goToNext = () => {
    if (currentStep < calibrationSteps.length - 1) {
      setCurrentStep(currentStep + 1)
    }
  }

  const currentCalibration = calibrationSteps[currentStep]

  return (
    <div className="relative min-h-screen bg-background">
      {/* Header */}
      <header className="absolute top-0 left-0 right-0 z-10 p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground mb-1">
              단계 {currentStep + 1} / {calibrationSteps.length}
            </p>
            <h1 className="text-2xl font-bold text-foreground">
              {currentCalibration.title}
            </h1>
            <p className="text-muted-foreground mt-1">
              {currentCalibration.description}
            </p>
          </div>
          
          {/* Step indicators */}
          <div className="flex gap-2">
            {calibrationSteps.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentStep(index)}
                className={`w-3 h-3 rounded-full transition-all ${
                  index === currentStep
                    ? "bg-primary scale-110"
                    : index < currentStep
                    ? "bg-primary/50"
                    : "bg-muted"
                }`}
                aria-label={`단계 ${index + 1}로 이동`}
              />
            ))}
          </div>
        </div>
      </header>

      {/* Spline Embed */}
      <div className="absolute inset-0">
        <iframe
          src={currentCalibration.splineUrl}
          frameBorder="0"
          width="100%"
          height="100%"
          title={currentCalibration.title}
          className="w-full h-full"
          allow="autoplay; fullscreen"
        />
      </div>

      {/* Navigation Buttons */}
      <div className="absolute bottom-6 right-6 z-10 flex gap-3">
        <Button
          variant="outline"
          size="lg"
          onClick={goToPrevious}
          disabled={currentStep === 0}
          className="bg-background/80 backdrop-blur-sm hover:bg-background/90"
        >
          <ChevronLeft className="w-5 h-5 mr-1" />
          이전
        </Button>
        <Button
          size="lg"
          onClick={goToNext}
          disabled={currentStep === calibrationSteps.length - 1}
          className="bg-primary hover:bg-primary/90"
        >
          다음
          <ChevronRight className="w-5 h-5 ml-1" />
        </Button>
      </div>

      {/* Progress bar */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-muted">
        <div
          className="h-full bg-primary transition-all duration-300"
          style={{
            width: `${((currentStep + 1) / calibrationSteps.length) * 100}%`,
          }}
        />
      </div>
    </div>
  )
}
