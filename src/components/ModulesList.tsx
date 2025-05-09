"use client";
import React, { useRef, useState, useCallback, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { GlobalsDocumentData } from "../../prismicio-types";
import { useModuleFilter } from "@/providers/ModuleFilterProvider";
import { ModuleTile } from "./ModuleTile";
import { FaChevronUp, FaChevronDown } from "react-icons/fa";
import throttle from "@/utils/throttle";
import { ModuleFiltersButtons } from "./ModulesList/ModuleFilterButtons";

interface ModuleListProps {
  global: GlobalsDocumentData;
}

const ModulesList: React.FC<ModuleListProps> = ({ global }) => {
  const { filteredModules, setActiveModule, activeModule } = useModuleFilter();

  const router = useRouter();
  const searchParams = useSearchParams();
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const [containerHeight, setContainerHeight] = useState("auto");
  const [showScrollUp, setShowScrollUp] = useState(false);
  const [showScrollDown, setShowScrollDown] = useState(false);

  const updateContainerHeight = useCallback(() => {
    if (!scrollContainerRef.current) return;
    const containerTop = scrollContainerRef.current.getBoundingClientRect().top;
    const viewportHeight = window.innerHeight;
    const offset = 20;
    const availableHeight = Math.max(viewportHeight - containerTop - offset, 0);
    setContainerHeight(`${availableHeight}px`);
  }, []);

  const updateScrollButtons = useCallback(() => {
    if (!scrollContainerRef.current) return;
    const { scrollHeight, clientHeight, scrollTop } =
      scrollContainerRef.current;
    const isOverflowing = scrollHeight > clientHeight;

    // Add a small threshold to prevent flickering
    const scrollThreshold = 5;
    setShowScrollUp(isOverflowing && scrollTop > scrollThreshold);
    setShowScrollDown(
      isOverflowing && scrollTop + clientHeight < scrollHeight - scrollThreshold
    );
  }, []);

  const handleClickScroll = useCallback(
    (direction: "up" | "down") => {
      if (scrollContainerRef.current) {
        const scrollAmount = parseInt(containerHeight) - 140;
        scrollContainerRef.current.scrollBy({
          top: direction === "up" ? -scrollAmount : scrollAmount,
          behavior: "smooth",
        });
      }
    },
    [containerHeight]
  );

  const handleModuleClick = useCallback(
    (uid: string) => {
      setActiveModule(uid);
      router.push(`?module=${uid}`, { scroll: false });

      // Only scroll if user is not already at the top of the page
      if (window.scrollY <= 0) return;
      window.scrollTo({ top: 0, behavior: "smooth" });

      requestAnimationFrame(() => {
        if (!scrollContainerRef.current) return;
        const tileElement = document.getElementById(`module-tile-${uid}`);
        if (tileElement) {
          const stickyHeaderHeight = 60;
          const tileOffset = tileElement.offsetTop;
          scrollContainerRef.current.scrollTo({
            top: tileOffset - stickyHeaderHeight,
            behavior: "smooth",
          });
        }
      });
    },
    [setActiveModule, router]
  );

  useEffect(() => {
    const scrollEl = scrollContainerRef.current;
    if (!scrollEl) return;

    const handleScroll = throttle(() => {
      updateScrollButtons();
    }, 100);

    const handleResize = throttle(() => {
      updateContainerHeight();
      updateScrollButtons();
    }, 100);

    // Use ResizeObserver for more efficient resize tracking
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(scrollEl);

    // Add scroll listener to the container
    scrollEl.addEventListener("scroll", handleScroll);

    // Add window resize listener
    window.addEventListener("resize", handleResize, { passive: true });

    return () => {
      resizeObserver.disconnect();
      scrollEl.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);
    };
  }, [updateContainerHeight, updateScrollButtons]);

  // Auto-scroll to the module if ?module=uid is set
  useEffect(() => {
    const currentModule = searchParams.get("module");
    if (currentModule) {
      requestAnimationFrame(() => {
        if (!scrollContainerRef.current) return;
        const tileElement = document.getElementById(
          `module-tile-${currentModule}`
        );
        if (tileElement) {
          const stickyHeaderHeight = 60;
          const tileOffset = tileElement.offsetTop;
          scrollContainerRef.current.scrollTo({
            top: tileOffset - stickyHeaderHeight,
            behavior: "smooth",
          });
        }
      });
    }
  }, [searchParams]);

  return (
    <div className="sticky top-0 md:block hidden">
      <div
        ref={scrollContainerRef}
        className="
          relative flex flex-col gap-6
          overflow-y-auto overflow-x-visible
          scrollbar-hide
        "
        style={{ maxHeight: containerHeight }}
        data-test-id="modules-list"
      >
        <div className="sticky top-0 z-10 bg-primary">
          <ModuleFiltersButtons />
        </div>

        {showScrollUp && (
          <button
            onClick={() => handleClickScroll("up")}
            className="
              sticky top-20
              left-0 w-full flex items-center justify-center 
              p-2 bg-complementary shadow-md hover:bg-focus transition-all 
              duration-300 ease-in-out opacity-100 focus:opacity-100 
              z-10 rounded-2xl focus:rounded-2xl
            "
            aria-label="Scroll up"
          >
            <FaChevronUp className="text-black" />
          </button>
        )}
        <div className="flex flex-col gap-5 px-2 pb-2">
          {filteredModules.map((module, index) => (
            <div
              key={module.uid}
              id={`module-tile-${module.uid}`}
              className="transition-colors"
            >
              <ModuleTile
                title={module.data.title || module.uid || `Module ${index + 1}`}
                time={module.data.time_estimate || "None"}
                image={module.data.image}
                onClick={() => handleModuleClick(module.uid)}
                global={global}
                progress={module?.progressPercentage || 0}
                open={module.uid === activeModule?.uid}
                showProgressBar={module.lessons.length > 0}
              />
            </div>
          ))}
        </div>

        {showScrollDown && (
          <button
            onClick={() => handleClickScroll("down")}
            className="
              sticky bottom-0 left-0 w-full flex items-center justify-center 
              p-2 bg-complementary shadow-md hover:bg-focus
              transition-all duration-300 ease-in-out opacity-100 
              focus:opacity-100 z-10 rounded-2xl focus:rounded-2xl
            "
            aria-label="Scroll down"
          >
            <FaChevronDown className="text-black" />
          </button>
        )}
      </div>
    </div>
  );
};

export default ModulesList;
