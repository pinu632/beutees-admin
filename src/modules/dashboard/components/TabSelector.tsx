import { useLayoutEffect, useRef, useState } from "react"

type TabSelectorProps = {
    tabs: string[]
}

export default function TabSelector({ tabs }: TabSelectorProps) {
    const [activeTab, setActiveTab] = useState(0)
    const containerRef = useRef<HTMLDivElement>(null)
    const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
    const [indicatorStyle, setIndicatorStyle] = useState({
        width: 0,
        left: 0,
    })

    useLayoutEffect(() => {
        const activeEl = tabRefs.current[activeTab]
        const containerEl = containerRef.current

        if (activeEl && containerEl) {
            const tabRect = activeEl.getBoundingClientRect()
            const containerRect = containerEl.getBoundingClientRect()

            setIndicatorStyle({
                width: tabRect.width,
                left: tabRect.left - containerRect.left,
            })
        }
    }, [activeTab])

    return (
        <div className="w-full mt-2">
            <div
                ref={containerRef}
                className="relative flex gap-5 items-center text-[16px] font-medium px-1"
            >
                {tabs.map((tab, index) => (
                    <button
                        key={index}
                        ref={(el) => { tabRefs.current[index] = el }}
                        onClick={() => setActiveTab(index)}
                        className={`sm:min-w-[100px] pb-2 transition-colors ${activeTab === index
                                ? "text-blue-600"
                                : "text-gray-600"
                            }`}
                    >
                        {tab}
                    </button>
                ))}

                {/* Sliding Indicator */}
                <span
                    className="absolute bottom-0 h-[2px] bg-blue-500 transition-all duration-300 ease-out"
                    style={{
                        width: indicatorStyle.width,
                        left: indicatorStyle.left,
                    }}
                />
            </div>

            {/* Base line */}
            <div className="w-full h-[1px] bg-gray-300"></div>
        </div>
    )
}
