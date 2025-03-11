import React from "react";
import {
  GlobalsDocumentData,
  MenusDocumentDataSlices1Slice,
} from "../../../prismicio-types";
import { ContactSection, Grid, ResponsiveImage } from "..";
import { SliceZone } from "@prismicio/react";
import { components } from "@/slices";
import { FaEnvelope, FaPhone } from "react-icons/fa";
import { FaHouse } from "react-icons/fa6";

interface FooterProps {
  global?: GlobalsDocumentData;
  slices: MenusDocumentDataSlices1Slice[] | undefined;
}

export const Footer = ({ global, slices }: FooterProps) => {
  const numberOfSlices = (slices?.length ?? 0) + 1;

  return (
    <footer className="bg-black text-white">
      <nav className="py-14 px-5 mx-auto max-w-screen-xl w-full flex flex-col gap-24">
        <Grid maxColumns={numberOfSlices} gridClassName="md:gap-5 gap-12 justify-center text-center md:justify-start md:text-left">
          <SliceZone slices={slices} components={components} />
          {/* Added pl-2 for padding for links to look visually better inside ContactSection. Also in SliceZone */}
            {/* Contact Section */}
            <ContactSection
              phone={global?.phone}
              address={global?.address}
              email={global?.email}
            />
        </Grid>
        <ResponsiveImage
          image={global?.footer_image}
          imageHeightClassName="max-h-[40px] w-auto"
          containerClassName="self-center"
        />
      </nav>
    </footer>
  );
};
