import {
  Popover,
  PopoverBackdrop,
  PopoverButton,
  PopoverPanel,
  Transition,
} from "@headlessui/react";
import React, { ReactNode } from "react";
import { FaChevronDown } from "react-icons/fa";
import { LessonList } from "./LessonList";

interface LessonListPopoverProps {
  context: {
    anchorIds: { id: string; label: string; lessonUid: string }[];
    lang: string;
  };
}

export const LessonListPopover = ({ context }: LessonListPopoverProps) => {
  return (
    <Popover className="print:hidden">
      <PopoverButton className="block md:hidden fixed bottom-4 right-4 btn btn-secondary z-20 shadow-primary-shadow data-[active]:btn-primary">
        Lessons
      </PopoverButton>
      <PopoverBackdrop className="fixed inset-0 bg-black/45 z-10" />
      <PopoverPanel
        transition
        anchor="bottom"
        className="p-4 z-20 w-full transition duration-200 ease-in-out [--anchor-gap:var(--spacing-5)] data-[closed]:opacity-0"
      >
        <LessonList context={context} />
      </PopoverPanel>
    </Popover>
  );
};
