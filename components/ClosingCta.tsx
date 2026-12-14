import Reveal from "./Reveal";
import SlideToAnswer from "./SlideToAnswer";
import TurtlePond from "./TurtlePond";

/**
 * The last thing on the homepage: a closing pitch with the iPhone style
 * "slide to answer" control that opens the contact page.
 */
export default function ClosingCta() {
  return (
    <section id="contact" data-nav="contact" className="mx-auto mt-16 w-full max-w-5xl px-4 pb-12 sm:mt-24 sm:px-6">
      <div className="relative isolate px-4 py-16 sm:px-10 sm:py-24">
        {/* A pond with turtles swimming behind the text. */}
        <TurtlePond />
        {/* A soft wash of the page color behind the words, so they stay easy to read over the water. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-[5] [background:radial-gradient(ellipse_38%_42%_at_center,var(--background)_0%,transparent_100%)] opacity-80"
        />

        <Reveal className="relative mx-auto flex max-w-[720px] flex-col items-center text-center">
          <h2 className="heading-5 sm:heading-3">
            <span className="block text-balance">
              <span className="font-normal text-muted">Got an idea worth</span> building?
            </span>
            <span className="block text-balance">
              <span className="font-normal text-muted">Let&rsquo;s talk it</span> through.
            </span>
          </h2>

          <div className="mt-8">
            <SlideToAnswer />
          </div>

          <p className="body-3 mt-8 text-pretty">
            I&rsquo;m taking on freelance projects and open to full time roles.
          </p>
          <p className="body-6 mt-1 text-muted">Tell me what you&rsquo;re working on.</p>
        </Reveal>
      </div>
    </section>
  );
}
