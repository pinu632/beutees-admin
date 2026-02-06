import {
    Calendar,
    ChevronLeft,
    ChevronRight,
    Filter,
    Stethoscope,
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

import { DayWeekToggle } from './DayWeekToggle';

const AppointmentToolbar = () => {
    return (
        <div className="w-full bg-white border-b border-gray-300 px-4 py-2.5">
            <div className="flex flex-col lg:flex-row items-center justify-between gap-4 lg:gap-8">

                {/* LEFT SECTION: Stats */}
                <div className="flex items-center gap-3 order-2 lg:order-1 w-full lg:w-auto justify-center lg:justify-start">
                    <div className="h-10 w-10 bg-gray-200 rounded-lg flex items-center justify-center shrink-0">
                        <Calendar className="h-5 w-5 text-slate-600" />
                    </div>
                    <div className="flex items-baseline gap-2">
                        <span className="text-xl font-bold text-slate-900">16</span>
                        <span className="text-sm font-medium text-slate-500">total appointments</span>
                    </div>
                </div>

                {/* CENTER SECTION: Date Navigation & Toggle */}
                <div className="flex flex-wrap sm:flex-nowrap items-center justify-center gap-4 lg:gap-6 order-1 lg:order-2 w-full lg:w-auto border-b lg:border-none pb-4 lg:pb-0">

                    {/* Today & Navigation Group */}
                    <div className="flex items-center gap-2">
                        <Button variant="outline" className="h-9 px-3 border-2 border-blue-600 text-slate-700 hover:bg-blue-50 hover:text-blue-700 font-medium text-xs sm:text-sm">
                            Today
                        </Button>
                        <div className="flex items-center">
                            <button className="text-slate-400 cursor-pointer">
                                <ChevronLeft className="h-6 w-6" />
                            </button>

                            <button className="text-slate-400 cursor-pointer">
                                <ChevronRight className="h-6 w-6" />
                            </button>
                        </div>

                        <span className="text-sm sm:text-base font-bold text-slate-900 min-w-[130px] text-center">
                            Fri, 16 May 2022
                        </span>
                    </div>

                    {/* Separator (Desktop only) */}
                    <div className="hidden lg:block h-6 w-px bg-slate-200"></div>

                    {/* Day/Week Toggle */}
                    <DayWeekToggle />
                </div>

                {/* RIGHT SECTION: Filters */}
                <div className="flex items-center gap-3 order-3 w-full lg:w-auto">
                    <Select defaultValue="all">
                        <SelectTrigger className="w-full lg:w-[160px] h-9 bg-white border-gray-300">
                            <div className="flex items-center gap-2">
                                <Stethoscope className="h-4 w-4 text-slate-900" />
                                <SelectValue placeholder="Select Dentist" />
                            </div>
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Dentist</SelectItem>
                            <SelectItem value="dr-smith">Dr. Smith</SelectItem>
                            <SelectItem value="dr-doe">Dr. Doe</SelectItem>
                        </SelectContent>
                    </Select>

                    <Button variant="outline" className="h-9 gap-2 text-slate-700 border-gray-300 hover:bg-slate-50 shrink-0">
                        <Filter className="h-4 w-4" />
                        <span className="hidden sm:inline">Filters</span>
                    </Button>
                </div>

            </div>
        </div>
    );
};

export default AppointmentToolbar;
