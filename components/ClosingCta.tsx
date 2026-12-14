import Reveal from "./Reveal";
import SlideToAnswer from "./SlideToAnswer";

/**
 * The last thing on the homepage: a framed closing pitch with the iPhone style
 * "slide to answer" control that opens the contact page.
 */
export default function ClosingCta() {
  return (
    <section id="contact" data-nav="contact" className="mx-auto mt-24 w-full max-w-5xl px-4 pb-16 sm:mt-32 sm:px-6">
      <div className="relative isolate border border-line px-4 py-20 sm:px-10 sm:py-28">
        {/* Corner marks on the frame. */}
        {["-left-1 -top-1", "-right-1 -top-1", "-bottom-1 -left-1", "-bottom-1 -right-1"].map((pos) => (
          <span key={pos} aria-hidden className={`absolute ${pos} size-2 border border-line bg-background`} />
        ))}
        {/* Dot grid, fading out toward the edges. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 [background-image:radial-gradient(var(--muted)_1px,transparent_1.2px)] [background-size:22px_22px] opacity-40 [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_70%)]"
        />

        <Reveal className="relative mx-auto flex max-w-[720px] flex-col items-center text-center">
          <h2 className="heading-4 sm:heading-2">
            <span className="block text-balance">
              <span className="font-normal text-muted">Got an idea worth</span> building?
            </span>
            <span className="block text-balance">
              <span className="font-normal text-muted">Let&rsquo;s talk it</span> through.
            </span>
          </h2>

          <div className="mt-12">
            <SlideToAnswer />
          </div>

          <p className="title-2 mt-12 text-pretty sm:font-normal">
            I&rsquo;m taking on freelance projects and open to full time roles.
          </p>
          <p className="body-3 mt-2 text-muted">Tell me what you&rsquo;re working on.</p>
        </Reveal>
      </div>
    </section>
  );
}
