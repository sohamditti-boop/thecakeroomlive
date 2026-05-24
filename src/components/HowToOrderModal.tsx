import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { LayoutGrid, MousePointerClick, FileText, MessageCircle, ArrowRight, ArrowDown } from 'lucide-react';

interface HowToOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const HowToOrderModal = ({ isOpen, onClose }: HowToOrderModalProps) => {
  const steps = [
    { 
      icon: LayoutGrid, 
      text: "1. CHOOSE A\nDESIGN", 
      iconColor: "text-blue-500", 
      iconBg: "bg-blue-50",
      borderColor: "border-blue-200"
    },
    { 
      icon: MousePointerClick, 
      text: "2. CLICK ON\nORDER", 
      iconColor: "text-orange-500", 
      iconBg: "bg-orange-50",
      borderColor: "border-orange-200"
    },
    { 
      icon: FileText, 
      text: "3. FILL THE\nREQUIREMENTS\nFORM", 
      iconColor: "text-pink-500", 
      iconBg: "bg-pink-50",
      borderColor: "border-pink-200"
    },
    { 
      icon: MessageCircle, 
      text: "4. WAIT FOR\nWHATSAPP\nRESPONSE", 
      iconColor: "text-green-500", 
      iconBg: "bg-green-50",
      borderColor: "border-green-200"
    }
  ];

  const renderStep = (index: number) => {
    const step = steps[index];
    const Icon = step.icon;
    return (
      <div key={index} className="flex flex-col items-center flex-1 max-w-[140px]">
        <div className={`w-20 h-24 bg-white rounded-xl shadow-md border-2 ${step.borderColor} flex items-center justify-center mb-3 transition-transform hover:-translate-y-1`}>
          <div className={`w-12 h-12 rounded-full ${step.iconBg} flex items-center justify-center`}>
             <Icon className={`w-6 h-6 ${step.iconColor}`} />
          </div>
        </div>
        <p className="text-[11px] min-[380px]:text-xs font-bold text-slate-700 text-center uppercase leading-snug whitespace-pre-line tracking-tight px-1">
          {step.text}
        </p>
      </div>
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="w-[95vw] max-w-[800px] rounded-[24px] bg-gradient-to-br from-[#EBF6FA] via-[#F4F8F4] to-[#FFF3E6] border-none shadow-xl overflow-y-auto max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="sr-only">How to Order Navigation</DialogTitle>
        </DialogHeader>
        
        <div className="flex flex-col items-center p-2 sm:p-6 overflow-hidden">
          <div className="text-center mb-8">
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-slate-800 leading-tight mb-3">
              Order Your Custom Cake in <br className="hidden sm:block"/>
              <span className="text-[#FF4081]">4 Easy Steps</span>
            </h1>
            <p className="text-base md:text-lg text-slate-600 font-medium">
              From design to delivery, we make it simple.
            </p>
          </div>

          {/* Desktop/Tablet Steps */}
          <div className="hidden sm:flex w-full flex-row items-center justify-center gap-2 md:gap-4 flex-wrap">
            {steps.map((step, index) => {
               const Icon = step.icon;
               return (
                 <div key={index} className="flex flex-row items-center mb-4">
                   <div className="flex flex-col items-center max-w-[120px]">
                     <div className={`w-20 h-24 md:w-24 md:h-28 bg-white rounded-xl shadow-md border-2 ${step.borderColor} flex items-center justify-center mb-4 transition-transform hover:-translate-y-1`}>
                       <div className={`w-12 h-12 md:w-14 md:h-14 rounded-full ${step.iconBg} flex items-center justify-center`}>
                          <Icon className={`w-6 h-6 md:w-8 md:h-8 ${step.iconColor}`} />
                       </div>
                     </div>
                     <p className="text-xs md:text-sm font-bold text-slate-700 text-center uppercase leading-snug whitespace-pre-line tracking-tight">
                       {step.text}
                     </p>
                   </div>

                   {index < steps.length - 1 && (
                     <div className="mx-2 md:mx-4 flex items-center justify-center text-[#D2C5B8]">
                       <ArrowRight className="w-6 h-6 md:w-8 md:h-8" />
                     </div>
                   )}
                 </div>
               );
            })}
          </div>

          {/* Mobile Steps Details (2x2 Grid) */}
          <div className="flex flex-col items-center gap-2 sm:hidden w-full pb-4">
             <div className="flex flex-row items-start justify-center gap-2 w-full px-1">
                {renderStep(0)}
                <div className="flex items-center justify-center h-24 text-[#D2C5B8] shrink-0">
                  <ArrowRight className="w-5 h-5 min-[380px]:w-6 min-[380px]:h-6" />
                </div>
                {renderStep(1)}
             </div>

             <div className="flex justify-center w-full text-[#D2C5B8] py-2">
                <ArrowDown className="w-6 h-6 animate-bounce" />
             </div>

             <div className="flex flex-row items-start justify-center gap-2 w-full px-1">
                {renderStep(2)}
                <div className="flex items-center justify-center h-24 text-[#D2C5B8] shrink-0">
                  <ArrowRight className="w-5 h-5 min-[380px]:w-6 min-[380px]:h-6" />
                </div>
                {renderStep(3)}
             </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default HowToOrderModal;
