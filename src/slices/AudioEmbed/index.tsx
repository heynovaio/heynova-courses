import { FC } from "react";
import { Content } from "@prismicio/client";
import { PrismicRichText, SliceComponentProps } from "@prismicio/react";
import { AudioPlayer, Container, ContentBox, Section } from "@/components";
import { components } from "@/utils";

/**
 * Props for `AudioEmbed`.
 */
export type AudioEmbedProps = SliceComponentProps<Content.AudioEmbedSlice>;

/**
 * Component for "AudioEmbed" Slices.
 */
const AudioEmbed: FC<AudioEmbedProps> = ({ slice }) => {
  const audioUrl =
    slice.primary?.audio?.link_type === "Media" ? slice.primary.audio.url : "";

  return (
    <Section
      data-slice-type={slice.slice_type}
      data-slice-variation={slice.variation}
      data-test-id="audio-embed-slice"
      styling="flex w-full"
    >
      <Container containerClassName="flex flex-col w-full">
        <div className="border border-black rounded-2xl p-10">
          <ContentBox
            title={slice.primary.title}
            content={
              <PrismicRichText
                field={slice.primary.body}
                components={components}
              />
            }
            titleGap="break-words"
          />
          {slice.primary.audio.link_type === "Media" && (
            <AudioPlayer audioUrl={audioUrl} />
          )}
        </div>
      </Container>
    </Section>
  );
};

export default AudioEmbed;
