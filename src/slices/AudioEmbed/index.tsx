import { FC } from "react";
import { Content } from "@prismicio/client";
import { SliceComponentProps } from "@prismicio/react";

/**
 * Props for `AudioEmbed`.
 */
export type AudioEmbedProps = SliceComponentProps<Content.AudioEmbedSlice>;

/**
 * Component for "AudioEmbed" Slices.
 */
const AudioEmbed: FC<AudioEmbedProps> = ({ slice }) => {
  return (
    <section
      data-slice-type={slice.slice_type}
      data-slice-variation={slice.variation}
    >
      Placeholder component for audio_embed (variation: {slice.variation})
      Slices
    </section>
  );
};

export default AudioEmbed;
