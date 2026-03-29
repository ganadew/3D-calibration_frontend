import EyeMouseUI from "@/components/eye-mouse/eye-mouse-ui"
import { Toaster } from "sonner"

export default function Home() {
  return (
    <div className="relative min-h-screen bg-[#ffffff] font-sans overflow-hidden">
      <Toaster position="bottom-center" richColors />

      <EyeMouseUI />
      <footer className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50">
        <p className="text-xs text-[#9ca3af]">
          {"원형 UI를 클릭하여 기능을 선택하세요"}
        </p>
      </footer>
    </div>
  )
}
