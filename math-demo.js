// Embed an independent MathStudio page in an article. URLs are relative to
// this module so moving the complete publication directory keeps links valid.
class MathDemo extends HTMLElement {
    static observedAttributes = ['feature', 'title', 'suite', 'equation'];

    constructor() {
        super();
        const root = this.attachShadow({mode: 'open'});
        const style = document.createElement('style');
        style.textContent = `
            :host { display:block; width:100%; aspect-ratio:11/7; overflow:hidden; position:relative; background:#161c24 }
            iframe { position:absolute; inset:0; border:0; transform-origin:top left; }
        `;
        this.frame = document.createElement('iframe');
        this.frame.loading = 'lazy';
        this.frame.allowFullscreen = true;
        root.append(style, this.frame);
        this.resize = new ResizeObserver(([entry]) => {
            const {width, height} = entry.contentRect;
            if (!width || !height) return;
            const scale = Math.min(1, width / 1100, height / 680);
            this.frame.width = Math.ceil(width / scale);
            this.frame.height = Math.ceil(height / scale);
            this.frame.style.transform = 'scale(' + scale + ')';
        });
    }

    connectedCallback() {
        this.resize.observe(this);
        this.render();
    }
    disconnectedCallback() { this.resize.disconnect(); }
    attributeChangedCallback() { if (this.isConnected) this.render(); }

    render() {
        const id = this.getAttribute('feature') || '';
        if (!/^[a-z][a-z0-9-]*$/.test(id)) {
            this.frame.removeAttribute('src');
            return;
        }
        const path = this.hasAttribute('suite') ? './index.html?feature=' + id : './features/' + id + '/index.html';
        const url = new URL(path, import.meta.url);
        const equation = this.getAttribute('equation');
        if (equation && (id === 'algebraic-real' || id === 'algebraic-curve'))
            url.searchParams.set('equation', equation);
        this.frame.title = this.getAttribute('title') || 'MathStudio · ' + id;
        if (this.frame.src !== url.href) this.frame.src = url.href;
    }
}

if (!customElements.get('math-demo')) customElements.define('math-demo', MathDemo);
