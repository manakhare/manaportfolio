import Image from "next/image";
import CutoutName from "@/components/book/CutoutName";
import { Doodle, Label, Washi } from "@/components/book/Decor";
import Sticker from "@/components/book/Sticker";
import { art } from "@/lib/assets";
import { profile } from "@/lib/content";

// The scrapbook's front cover: linen boards with the name glued on in
// cut-out letters, label-maker strips, a taped-on photo and a starfish. Only on screen while the book is
// closed or opening. On wide screens it is hinged at the spine (book); on
// phones it is the notepad's cover, hinged at the top.
export default function Cover() {
  return (
    <div className="cover-leaf" aria-hidden>
      <div className="cover-face">
        <Label x="9%" y="9%" r={-5} size={3.6}>
          Hello!
        </Label>
        <CutoutName as="p" name={profile.name} className="cover-name" />
        <p className="cover-caption">field notes</p>
        <Doodle kind="sparkle" x="80%" y="15%" w={8} tone="#f6efe0" />
        {/* <Label x="56%" y="45%" r={4} size={3} tone="cream">
          Beach days
        </Label> */}
        <figure className="absolute" style={{ left: "9%", top: "50%", width: "40%", rotate: "-6deg" }}>
          <span className="polaroid">
            <Image src={art.meBeachPhoto.src} alt="" width={art.meBeachPhoto.width} height={art.meBeachPhoto.height} sizes="20vw" className="aspect-[4/5] object-cover" />
            <figcaption>salt &amp; sun</figcaption>
          </span>
          <Washi x="28%" y="-5%" w={18} r={-8} pattern="stripes" tone="sea" />
        </figure>
        <Sticker {...art.starfish} x="74%" y="37%" w={14} r={14} />
        <Label x="54%" y="53%" r={-4} size={2.6} tone="blue">
          {profile.location}
        </Label>
      </div>
      <div className="cover-back" />
    </div>
  );
}
