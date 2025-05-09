"use client";
import { useModuleFilter } from "@/providers/ModuleFilterProvider";
import { CloseButton, Dialog, DialogPanel } from "@headlessui/react";
import React, { useEffect, useState } from "react";
import { ModuleTile } from "../ModuleTile";
import { GlobalsDocumentData } from "../../../prismicio-types";
import ActiveModule from "../ActiveModule";
import { FaXmark } from "react-icons/fa6";
import { ModuleFiltersButtons } from "./ModuleFilterButtons";
import { useWindowSize } from "@/hooks/useWindowsSize";

export interface ModulesListPopoverProps {
  global: GlobalsDocumentData;
  lang: string; // Add lang to the props
}

export const ModulesListPopover = ({
  global,
  lang,
}: ModulesListPopoverProps) => {
  const { filteredModules, setActiveModule, activeModule } = useModuleFilter();
  const windowSize = useWindowSize();
  const isMobile = windowSize.width < 768;
  let [isOpen, setIsOpen] = useState(false);

  const handleModuleClick = (moduleId: string) => {
    setIsOpen(true);
    setActiveModule(moduleId);
  };

  useEffect(() => {
    if (isMobile) {
      setIsOpen(false);
    }
  }, [isMobile]);

  return (
    <div className="flex flex-col md:hidden">
      <ModuleFiltersButtons />
      <div className="flex flex-col gap-7">
        {filteredModules.map((module, index) => (
          <div
            key={module.uid}
            id={`module-tile-${module.uid}`}
            className="transition-colors flex"
          >
            <ModuleTile
              title={module.data.title || module.uid || `Module ${index + 1}`}
              time={module.data.time_estimate || "None"}
              image={module.data.image}
              global={global}
              progress={module?.progressPercentage || 0}
              open={module.uid === activeModule?.uid}
              onClick={() => handleModuleClick(module.uid)}
              showProgressBar={module.lessons.length > 0}
            />
          </div>
        ))}
        <Dialog
          open={isOpen}
          onClose={() => setIsOpen(false)}
          className="relative z-50"
        >
          <div className="fixed bg-white inset-0 flex w-full overflow-auto">
            <DialogPanel className="border bg-white">
              <CloseButton
                className="z-20 fixed top-4 right-4 p-5 btn-secondary rounded-full duration-300 ease-out data-[closed]:scale-95 data-[closed]:opacity-0"
                onClick={() => setIsOpen(false)}
              >
                <FaXmark className="h-8 w-8" />
              </CloseButton>
              <ActiveModule global={global} lang={lang} />{" "}
              {/* Pass lang to ActiveModule */}
            </DialogPanel>
          </div>
        </Dialog>
      </div>
    </div>
  );
};
