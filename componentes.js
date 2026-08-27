(() => {
  // src/Base.ts
  var Base = class {
    element;
    $(selector) {
      return this.element.querySelector(selector);
    }
    $$(selector) {
      const nodeList = this.element.querySelectorAll(selector);
      return Array.from(nodeList);
    }
  };
 
  // src/utils.ts
  var createElement = (html) => {
    const domParser = new DOMParser();
    const fragment = domParser.parseFromString(html, "text/html");
    const element = fragment.body.children[0] || fragment.head.children[0];
    return element;
  };
  var createElements = (html, fallback = "") => {
    const domParser = new DOMParser();
    const fragment = domParser.parseFromString(html, "text/html");
    const headElements = Array.from(fragment.head.children);
    const bodyElements = Array.from(fragment.body.children);
    const elements = [
      ...headElements,
      ...bodyElements
    ];
    return elements.length > 0 ? elements : createElements(fallback);
  };
  var getSiblings = (element) => {
    const siblings = element.parentElement?.children;
    return Array.from(siblings ?? []);
  };
  var getElementAttributes = (element) => {
    const attributeNames = element.getAttributeNames();
    return attributeNames.reduce((res, name) => {
      res[name] = element.getAttribute(name);
      return res;
    }, {});
  };
  var getElementStyles = (element) => {
    const computedStyle = getComputedStyle(element);
    const styleKeys = Object.keys(computedStyle).filter((x) => x.match(/^\D/));
    return styleKeys.reduce((res, name) => {
      const cssName = toCssName(name);
      res[name] = computedStyle.getPropertyValue(cssName);
      return res;
    }, {});
  };
  var toCssName = (name) => {
    return name.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase());
  };
 
  // src/ElementSelector.ts
  var ElementSelector = class extends Base {
    overlayElement;
    resolve = null;
    isActive = false;
    async selectElement() {
      return new Promise((resolve) => {
        console.log("selectElement()");
        if (!this.isActive) {
          this.resolve = resolve;
          this.clearHighlighting();
          const overlayHtml = '<div class="vcb-overlay"></div>';
          this.overlayElement = createElement(overlayHtml);
          document.body.appendChild(this.overlayElement);
          this.overlayElement.addEventListener("mousemove", this.onMouseMove);
          this.overlayElement.addEventListener("click", this.onClick);
          this.isActive = true;
        }
      });
    }
    cancelSelecting() {
      if (this.isActive) {
        this.overlayElement.remove();
        this.isActive = false;
      }
    }
    clearHighlighting() {
      const selectors = ".vcb-highlighted, .vcb-selected";
      const highlighted = document.querySelectorAll(selectors);
      Array.from(highlighted).forEach((x) => {
        x.classList.remove("vcb-highlighted");
        x.classList.remove("vcb-selected");
      });
    }
    onMouseMove = (e) => {
      const element = this.getElementFromEvent(e);
      if (element) {
        this.clearHighlighting();
        element.classList.add("vcb-highlighted");
      }
    };
    onClick = (e) => {
      const element = this.getElementFromEvent(e);
      if (element) {
        element.classList.remove("vcb-highlighted");
        element.classList.add("vcb-selected");
        this.cancelSelecting();
        this.resolve(element);
      }
    };
    getElementFromEvent({ x, y }) {
      const elements = document.elementsFromPoint(x, y);
      const element = elements[1];
      if (!element.closest(".vcb")) {
        return element;
      }
      return null;
    }
  };
 
  // src/SelectorGenerator.ts
  var SelectorGenerator = class {
    generate(element) {
      console.log("generate()", element);
      const selectors = [];
      do {
        console.log(element);
        if (element.id) {
          console.log("  by ID");
          const selectorById = this.getSelectorById(element);
          selectors.push(selectorById);
          break;
        } else {
          console.log(`  by tag: ${element.tagName}`);
          const selectorByTag = element.tagName;
          if (this.isUniqueAmongSiblings(element, selectorByTag)) {
            selectors.push(selectorByTag);
          } else if (this.escapeCssClass(element.className)) {
            console.log(`    by class: ${this.escapeCssClass(element.className)}`);
            const selectorByClass = this.getSelectorByClass(element);
            if (this.isUniqueAmongSiblings(element, selectorByClass)) {
              selectors.push(selectorByClass);
            } else {
              console.log("      by class and nth-child");
              const selectorByNthChild = this.getSelectorByNthChild(element);
              selectors.push(`${selectorByClass}${selectorByNthChild}`);
            }
          } else {
            console.log("    by tag and nth-child");
            const selectorByNthChild = this.getSelectorByNthChild(element);
            selectors.push(`${element.tagName}${selectorByNthChild}`);
          }
        }
        element = element.parentElement;
      } while (this.isNextIterationRequired(element));
      const result = selectors.reverse().join(" > ");
      this.logResult(result);
      return result;
    }
    getSelectorById(element) {
      const escapeCssId = this.escapeCssId(element.id);
      return `#${escapeCssId}`;
    }
    getSelectorByClass(element) {
      const classList = Array.from(element.classList);
      const selectorByClass = classList.map((x) => "." + x).join("");
      return this.escapeCssClass(selectorByClass);
    }
    getSelectorByNthChild(element) {
      const children = Array.from(element.parentElement.children);
      const index = children.indexOf(element) + 1;
      return `:nth-child(${index})`;
    }
    escapeCssId(selector) {
      const regExp = /([^\w#.>\\-])/g;
      return selector.replace(regExp, (match) => `\\${match}`).trim();
    }
    escapeCssClass(selector) {
      return selector.replace(/\.?vcb-\w+/g, "").trim();
    }
    isUniqueAmongSiblings(element, selector) {
      const siblings = Array.from(element.parentElement?.children ?? []);
      const count = siblings.reduce((res, sibling) => sibling.matches(selector) ? ++res : res, 0);
      return count <= 1;
    }
    isNextIterationRequired(element) {
      return element && !["HTML", "BODY"].includes(element.tagName);
    }
    logResult(selector) {
      console.log("  selector:", selector);
      const elements = document.querySelectorAll(selector);
      console.log("  elements:", Array.from(elements));
    }
  };
 
  // src/vcbCss.ts
  var vcbCss = new Promise((resolve) => {
    setTimeout(() => {
      if (window.__vcbCss) {
        resolve(window.__vcbCss);
      } else {
        fetch("styles/vcb.css").then((response) => response.text()).then(resolve);
      }
    });
  });
 
  // src/vcbHtml.ts
  var vcbHtml = new Promise((resolve) => {
    setTimeout(() => {
      if (window.__vcbHtml) {
        resolve(window.__vcbHtml);
      } else {
        fetch("vcb.html").then((response) => response.text()).then(resolve);
      }
    });
  });
 
  // src/Change.ts
  var Change = class {
    selector;
    kind;
    property;
    value;
    constructor(options) {
      Object.assign(this, options);
    }
  };
 
  // src/PropertyEditor.ts
  var PropertyEditor = class extends Base {
    onPropertyChanged;
    filter = "";
    constructor(options) {
      super();
      Object.assign(this, options);
    }
    render(host, properties) {
      const filtered = this.filterProperties(properties);
      this.element = host;
      this.element.innerHTML = `
<table class="vcb-property-editor">
<tr>
<td colspan="2">
<input type="search" placeholder="Search" value="${this.filter}" />
</td>
</tr>
        ${this.renderPropertyGrid(filtered)}
</table>
    `;
      this.element.addEventListener("input", this.onInput);
      const search = this.$("input[type=search]");
      search.addEventListener("change", () => {
        this.filter = search.value;
        this.render(host, properties);
      });
    }
    filterProperties(properties) {
      return Object.entries(properties).reduce((res, [property, value]) => {
        if (property.includes(this.filter)) {
          res[property] = value;
        }
        return res;
      }, {});
    }
    renderPropertyGrid(properties) {
      return Object.entries(properties).map(([property, value]) => {
        return `<tr>
<td class="vcb-property-name">
            ${toCssName(property)}
</td>
<td class="vcb-property-value" 
            contenteditable="true"
            spellcheck="false">
            ${value}
</td>
</tr>`;
      }).join("\n");
    }
    onInput = (event) => {
      const target = event.target;
      if (target.matches("td") && this.onPropertyChanged) {
        const target2 = event.target;
        const property = target2.parentElement.children[0].textContent.slice(0, -1).trim();
        const value = target2.textContent.trim();
        this.onPropertyChanged(property, value);
      }
    };
  };
 
  // src/JsGenerator.ts
  var JsGenerator = class {
    // Example:
    //   dom.query(selector).attr(name, value);
    //   dom.query(selector).css(prop, value);
    //   dom.query(selector).html(outerHTML);
    //   dom.query(selector).text(innerHTML);
    generate(changes) {
      const lines = changes.map((change) => {
        const query = `dom.query('${change.selector}')`;
        const property = change.property;
        const value = change.value.replace(/\r?\n/g, "\\n");
        switch (change.kind) {
          case "Text" /* Text */:
            return `${query}.text('${value}');`;
          case "Html" /* Html */:
            return `${query}.html('${value}');`;
          case "Attribute" /* Attribute */:
            return `${query}.attr('${property}', '${value}');`;
          case "Style" /* Style */:
            return `${query}.css('${property}', '${value}');`;
        }
      });
      return lines.join("\r\n");
    }
  };
 
  // src/ChangeViewer.ts
  var ChangeViewer = class extends Base {
    btnGenerate;
    txtResult;
    render(host, changes) {
      host.innerHTML = `
<button class="vcb-button">Generate JS</button>
<textarea style="display: none;"></textarea>
<br/>
<table class="vcb-change-viewer">
        ${this.renderChanges(changes)}
</table>
    `;
      this.btnGenerate = host.querySelector("button");
      this.txtResult = host.querySelector("textarea");
      this.btnGenerate.addEventListener(
        "click",
        () => this.onGenerateJs(changes)
      );
    }
    renderChanges(changes) {
      return changes.map((change) => `
<tr class="${change.kind}">
<td title="${change.selector}">
          ${this.renderSummary(change)}
</td>
<td>
          ${this.renderChange(change)}
</td>
</tr>
    `).join("\n");
    }
    renderSummary(change) {
      const selector = change.selector.match(/([^>]+)$/)[0].trim();
      return `${change.kind} of ${selector}`;
    }
    renderChange(change) {
      switch (change.kind) {
        case "Text" /* Text */:
        case "Html" /* Html */:
          return this.wrapInScript(change.value);
        case "Attribute" /* Attribute */:
        case "Style" /* Style */:
          return this.wrapInScript(`${change.property}: ${change.value}`);
      }
    }
    wrapInScript(value) {
      const styles = "display: block; white-space: pre-wrap;";
      return `<script type="text/plain" style="${styles}">${value}<\/script>`;
    }
    onGenerateJs = (changes) => {
      console.log("onGenerateJs()");
      const js = new JsGenerator().generate(changes);
      console.log("  js:\n", js);
      this.txtResult.style.display = "block";
      this.txtResult.innerHTML = js;
    };
  };
 
  // src/App.ts
  var App = class extends Base {
    // Injection
    elementSelector = new ElementSelector();
    selectorGenerator = new SelectorGenerator();
    attributeEditor = new PropertyEditor();
    styleEditor = new PropertyEditor();
    changeViewer = new ChangeViewer();
    // UI elements
    btnTabs;
    tabSections;
    divEditor;
    btnSelectElement;
    btnClearSelection;
    btnMoveSelectionLeft;
    btnMoveSelectionRight;
    btnSelectParent;
    btnSelectFirstChild;
    textSelector;
    textText;
    textOuterHtml;
    chkContentEditable;
    btnResetOuterHtml;
    btnApplyOuterHtml;
    hostAttributeEditor;
    hostStyleEditor;
    hostChangeViewer;
    // Properties
    selectedElement = null;
    selectedSelector;
    changes = [];
    // Initialization
    ////////////////////////////////////////
    constructor(options) {
      super();
      Object.assign(this, options);
    }
    async initialize() {
      const vcb = document.querySelector(".vcb");
      vcb?.remove();
      const html = await vcbHtml;
      this.element = createElement(html);
      document.body.appendChild(this.element);
      const css = await vcbCss;
      const style = createElement(`<style>${css}</style>`);
      document.head.appendChild(style);
      this.initUi();
      this.initEvents();
    }
    initUi() {
      this.btnTabs = this.$$(".vcb-tab-button");
      this.tabSections = this.$$(".vcb-section:not(.vcb-section-first)");
      this.divEditor = this.$(".vcb-editor");
      this.btnSelectElement = this.$(".vcb-select-element");
      this.btnClearSelection = this.$(".vcb-select-clear");
      this.btnMoveSelectionLeft = this.$(".vcb-select-left");
      this.btnMoveSelectionRight = this.$(".vcb-select-right");
      this.btnSelectParent = this.$(".vcb-select-parent");
      this.btnSelectFirstChild = this.$(".vcb-select-child");
      this.textSelector = this.$(".vcb-selector");
      this.textText = this.$("textarea.vcb-text");
      this.textOuterHtml = this.$("textarea.vcb-outer-html");
      this.btnResetOuterHtml = this.$(".vcb-outer-html-reset");
      this.btnApplyOuterHtml = this.$(".vcb-outer-html-apply");
      this.chkContentEditable = this.$(".chk-content-editable");
      this.hostAttributeEditor = this.$(".vcb-attribute-editor");
      this.hostStyleEditor = this.$(".vcb-style-editor");
      this.hostChangeViewer = this.$(".vcb-change-viewer");
    }
    initEvents() {
      this.btnTabs.forEach((tab) => tab.addEventListener("click", this.onTabClicked));
      this.btnSelectElement.addEventListener("click", this.onSelectElementClicked);
      this.btnClearSelection.addEventListener("click", this.onClearSelectionClicked);
      this.btnMoveSelectionLeft.addEventListener("click", this.onSelectLeftClicked);
      this.btnMoveSelectionRight.addEventListener("click", this.onSelectRightClicked);
      this.btnSelectParent.addEventListener("click", this.onSelectParentClicked);
      this.btnSelectFirstChild.addEventListener("click", this.onSelectFirstChildClicked);
      this.textText.addEventListener("input", this.onTextChanged);
      this.textOuterHtml.addEventListener("blur", this.onOuterHtmlBlurred);
      this.btnResetOuterHtml.addEventListener("click", this.onResetOuterHtmlClicked);
      this.btnApplyOuterHtml.addEventListener("click", this.onApplyOuterHtmlClicked);
      this.chkContentEditable.addEventListener("change", this.onContentEditableChecked);
    }
    // Actions
    //////////////////////////////////////
    setSelectedElement(element) {
      this.selectedElement = element;
      this.selectedSelector = this.selectorGenerator.generate(element);
      this.divEditor.classList.add("vcb-editor-visible");
      this.btnSelectElement.textContent = "\u2795Select";
      this.textSelector.innerText = this.selectedSelector;
      this.textText.value = this.selectedElement.textContent.trim();
      this.textOuterHtml.value = this.selectedElement.outerHTML.trim();
      this.elementSelector.clearHighlighting();
      element.classList.add("vcb-selected");
    }
    clearContentEditableFlags() {
      const selector = "[contenteditable=true]:not(.vcb *)";
      const nodes = document.querySelectorAll(selector);
      const editableElements = Array.from(nodes);
      editableElements.forEach((x) => x.contentEditable = "false");
      this.chkContentEditable.checked = false;
    }
    addChange(change) {
      const n = this.changes.length;
      const lastChange = this.changes[n - 1];
      const isSameSelector = change.selector === lastChange?.selector;
      const isSameKind = change.kind === lastChange?.kind;
      const isSameProperty = change.property === lastChange?.property;
      const isSameChange = isSameSelector && isSameKind && isSameProperty;
      if (isSameChange) {
        lastChange.property = change.property;
        lastChange.value = change.value;
      } else {
        this.changes.push(change);
      }
      this.renderChanges();
    }
    // Child component rendering
    ////////////////////////////////////////
    renderAttributeEditor() {
      if (this.selectedElement) {
        const properties = getElementAttributes(this.selectedElement);
        this.attributeEditor.render(this.hostAttributeEditor, properties);
        this.attributeEditor.onPropertyChanged = this.onAttributeChanged;
      }
    }
    renderStyleEditor() {
      if (this.selectedElement) {
        const styles = getElementStyles(this.selectedElement);
        this.styleEditor.render(this.hostStyleEditor, styles);
        this.styleEditor.onPropertyChanged = this.onStyleChanged;
      }
    }
    renderChanges() {
      this.changeViewer.render(this.hostChangeViewer, this.changes);
    }
    // Event handlers
    ////////////////////////////////////////
    onTabClicked = (e) => {
      e.preventDefault();
      const target = e.target;
      const siblings = getSiblings(target);
      const index = siblings.indexOf(target);
      this.btnTabs.forEach((x) => x.classList.remove("vcb-tab-button-active"));
      target.classList.add("vcb-tab-button-active");
      this.tabSections.forEach((x) => x.classList.remove("vcb-section-active"));
      this.tabSections[index].classList.add("vcb-section-active");
    };
    onSelectElementClicked = async () => {
      if (!this.elementSelector.isActive) {
        this.clearContentEditableFlags();
        this.btnSelectElement.textContent = "\u2716\uFE0FCancel";
        const selectedElement = await this.elementSelector.selectElement();
        this.setSelectedElement(selectedElement);
        this.renderAttributeEditor();
        this.renderStyleEditor();
      } else {
        await this.onClearSelectionClicked();
      }
    };
    onClearSelectionClicked = async () => {
      this.elementSelector.cancelSelecting();
      this.elementSelector.clearHighlighting();
      this.selectedElement = null;
      this.selectedSelector = "";
      this.clearContentEditableFlags();
      await this.initialize();
      this.renderChanges();
    };
    onSelectLeftClicked = () => {
      const element = this.selectedElement?.previousElementSibling;
      if (element) {
        this.setSelectedElement(element);
      }
    };
    onSelectRightClicked = () => {
      const element = this.selectedElement?.nextElementSibling;
      if (element) {
        this.setSelectedElement(element);
      }
    };
    onSelectParentClicked = () => {
      const element = this.selectedElement?.parentElement;
      if (element) {
        this.setSelectedElement(element);
      }
    };
    onSelectFirstChildClicked = () => {
      const children = Array.from(this.selectedElement?.children ?? []);
      if (children.length > 0) {
        const child = children.find((x) => x.tagName !== "HEAD");
        this.setSelectedElement(child);
      }
    };
    onTextChanged = () => {
      if (this.selectedElement) {
        const text = this.textText.value.trim();
        this.selectedElement.textContent = text;
        this.textOuterHtml.value = this.selectedElement.outerHTML.trim();
        this.addChange(new Change({
          kind: "Text" /* Text */,
          selector: this.selectedSelector,
          property: null,
          value: text
        }));
      }
    };
    onOuterHtmlBlurred = () => {
      if (this.selectedElement) {
      }
    };
    onResetOuterHtmlClicked = () => {
      if (this.selectedElement) {
        this.textOuterHtml.value = this.selectedElement.outerHTML.trim();
      }
    };
    onApplyOuterHtmlClicked = () => {
      if (this.selectedElement) {
        const prevSelector = this.selectedSelector;
        const html = this.textOuterHtml.value.trim();
        const fallback = "<span></span>";
        const replacement = createElements(html, fallback);
        this.selectedElement.replaceWith(...replacement);
        this.setSelectedElement(replacement[0]);
        this.renderAttributeEditor();
        this.renderStyleEditor();
        this.addChange(new Change({
          kind: "Html" /* Html */,
          selector: prevSelector,
          property: null,
          value: replacement.map((x) => x.outerHTML).join("\n")
        }));
      }
    };
    onAttributeChanged = (property, value) => {
      if (this.selectedElement) {
        console.log(`onAttributeChanged: ${property}: ${value}`);
        this.selectedElement.setAttribute(property, value);
        this.addChange(new Change({
          kind: "Attribute" /* Attribute */,
          selector: this.selectedSelector,
          property,
          value
        }));
      }
    };
    onStyleChanged = (property, value) => {
      if (this.selectedElement) {
        console.log(`onStyleChanged: ${property}: ${value}`);
        this.selectedElement.style.setProperty(property, value);
        this.addChange(new Change({
          kind: "Style" /* Style */,
          selector: this.selectedSelector,
          property,
          value
        }));
      }
    };
    onContentEditableChecked = () => {
      if (this.selectedElement) {
        if (this.chkContentEditable.checked) {
          this.selectedElement.contentEditable = "true";
          this.selectedElement.addEventListener("input", this.onContentEditableInput);
        } else {
          this.selectedElement.contentEditable = "false";
          this.selectedElement.removeEventListener("input", this.onContentEditableInput);
        }
        this.setSelectedElement(this.selectedElement);
      }
    };
    onContentEditableInput = () => {
      const value = this.selectedElement.outerHTML.replace(/contenteditable=".+?"/, "");
      this.textText.value = this.selectedElement.textContent.trim();
      this.textOuterHtml.value = this.selectedElement.outerHTML.trim();
      this.addChange(new Change({
        kind: "Html" /* Html */,
        selector: this.selectedSelector,
        property: null,
        value
      }));
    };
  };
 
  // src/index.ts
  console.log("VCB v0.0.0");
  var run = async () => {
    console.log("run()");
    const app = new App();
    await app.initialize();
    Object.defineProperty(window, "__vcb", {
      value: app,
      writable: true,
      configurable: true,
      enumerable: true
    });
  };
  if (document.readyState === "complete") {
    void run();
  } else {
    document.addEventListener("DOMContentLoaded", async () => {
      console.log("DOMContentLoaded");
      await run();
      console.log("Ready");
    });
  }
})();
window.__vcbCss = `
@font-face {
  font-family: "ojUxIconFont";
  src: url("https://static.oracle.com/cdn/fnd/gallery/2204.2.0/images/iconfont/ojuxIconFont_Rg.woff2");
}
 
*.vcb {
  all: initial;
  display: block;
  border: 0;
  padding: 0;
  margin: 0;
  font: initial;
  vertical-align: baseline;
  line-height: 1;
  content: '';
  border-collapse: collapse;
  border-spacing: 0;
  color: black;
}
 
.vcb {
  position: fixed;
 
  top: 0;
  right: 0;
  bottom: 0;
  z-index: 2147483647;
 
  width: 300px;
  /*height: 300px;*/
  padding: 20px;
  overflow: auto;
 
  border: none;
  /*border-radius: 12px;*/
  box-shadow: 3px 3px 13px rgba(0, 0, 0, 0.2);
  background: white;
  opacity: 1;
  user-select: auto;
 
  font-family: "Oracle Sans", sans-serif;
  font-size: 14px;
  line-height: 1;
}
 
.vcb h1 {
  margin: 0 0 10px 0;
  font-weight: bold;
  font-size: 20px;
}
 
.vcb h2 {
  margin: 0 0 10px 0;
  font-weight: bold;
  font-size: 14px;
}
 
.vcb-tab-button {
  text-decoration: none;
}
 
.vcb-tab-button.vcb-tab-button-active {
  font-weight: bold;
  text-decoration: underline;
}
 
.vcb .vcb-section:not(.vcb-section-active, .vcb-section-first) {
  display: none;
}
 
.vcb .vcb-section:not(.vcb-section-first) {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #eee;
}
 
.vcb .vcb-selector {
  font-weight: normal;
}
 
.vcb .vcb-editor {
  transition: 400ms;
  opacity: 0;
}
 
.vcb .vcb-editor.vcb-editor-visible {
  opacity: 1;
}
 
.vcb textarea.vcb-text {
  height: 40px;
}
 
/***************************************/
/* Controls ****************************/
/***************************************/
 
.vcb *:focus-visible {
  /*outline: 1px solid rgba(0, 0, 0, 0.3);*/
  outline: 2px dashed rgba(0, 0, 0, 0.1);
  background: #ffe;
}
 
.vcb .vcb-button {
  display: inline-block;
  margin: 0 10px 10px 0;
  padding: 5px;
  border: 1px solid #eee;
  cursor: pointer;
  box-shadow: 1px 1px 3px rgba(0, 0, 0, 0.1);
}
 
.vcb .vcb-button:not([disabled]):hover {
  background: #ccc;
}
 
.vcb .vcb-button:not([disabled]):active {
  background: #ccf;
}
 
.vcb textarea {
  width: 100%;
  height: 140px;
  border: 1px solid #eee;
}
 
.vcb table.vcb-property-editor {
  width: 100%;
  /*table-layout: fixed;*/
  border-collapse: collapse;
}
 
.vcb table.vcb-property-editor input[type=search] {
  width: 100%;
}
 
.vcb table.vcb-property-editor td {
  padding: 5px;
  border: 1px solid #ccc;
  vertical-align: top;
}
 
.vcb table.vcb-change-viewer {
  width: 100%;
  /*table-layout: fixed;*/
  border-collapse: collapse;
}
 
.vcb table.vcb-change-viewer td {
  padding: 5px;
  border: 1px solid #ccc;
  vertical-align: top;
}
 
.vcb table.vcb-change-viewer tr.Text {
  background: #eef;
}
 
.vcb table.vcb-change-viewer tr.Html {
  background: #fef;
}
 
.vcb table.vcb-change-viewer tr.Attribute {
  background: #eff;
}
 
.vcb table.vcb-change-viewer tr.Style {
  background: #fee;
}
 
/***************************************/
/* Overlay and Highlighting ************/
/***************************************/
 
.vcb-overlay {
  position: fixed;
  left: 0;
  top: 0;
  right: 0;
  bottom: 0;
  z-index: 2147483646;
  background: transparent;
}
 
.vcb-highlighted {
  /* Try: inset */
  outline: 3px dashed red !important;
  /*background: rgba(255, 0, 0, 0.1) !important;*/
}
 
.vcb-selected {
  outline: 3px solid red !important;
  /*background: rgba(255, 0, 0, 0.1) !important;*/
}
 
*:has(> .vcb-highlighted, > .vcb-selected) {
  overflow: visible !important;
}`;
window.__vcbHtml = `
<div class="vcb">
<div class="vcb-section vcb-section-first">
<a class="vcb-tab-button vcb-tab-button-active" href="#">Select & Edit</a> |
<a class="vcb-tab-button" href="#">Attributes</a> |
<a class="vcb-tab-button" href="#">Styles</a> |
<a class="vcb-tab-button" href="#">Changes</a>
</div>
 
  <div class="vcb-section vcb-section-active">
<h2>Selection</h2>
<div>
<button class="vcb-button vcb-select-element">➕Select</button>
<button class="vcb-button vcb-select-clear">❌Clear</button>
<br/>
<button class="vcb-button vcb-select-left">⬅️ Move left</button>
<button class="vcb-button vcb-select-right">➡️ Move Right</button>
<button class="vcb-button vcb-select-parent">🔼 Select parent</button>
<button class="vcb-button vcb-select-child">🚼 Select first child</button>
<br><br>
</div>
 
    <h2>
      Selector: <span class="vcb-selector">nothing selected&hellip;</span>
</h2>
<br>
 
    <div class="vcb-editor">
<h2>Text</h2>
<label>
<textarea class="vcb-text"></textarea>
</label>
<br><br>
 
      <h2>Outer HTML</h2>
<button class="vcb-button vcb-outer-html-reset">↩️Reset</button>
<button class="vcb-button vcb-outer-html-apply">✅Apply</button>
<label>
<textarea class="vcb-outer-html"></textarea>
</label>
<br><br>
 
      <label>
<input type="checkbox" value="true" class="chk-content-editable"/>
        Set Content editable (experimental)
</label>
</div>
</div>
 
  <div class="vcb-section vcb-attribute-editor">
    Select something first&hellip;
</div>
 
  <div class="vcb-section vcb-style-editor">
    Select something first&hellip;
</div>
 
  <div class="vcb-section vcb-change-viewer">
    Perform any action first&hellip;
</div>
</div>`;