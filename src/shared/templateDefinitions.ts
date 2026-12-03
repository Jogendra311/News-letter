export type LanguageMode = 'hi' | 'en' | 'bilingual';
export type DocumentStatus = 'draft' | 'review' | 'final' | 'archived';

export interface StatCardItem {
  id: string;
  iconKey: 'pie' | 'building' | 'network' | 'kpi';
  iconColor: string;
  label: string;
  value: string;
}

export interface ElementStyle {
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: string;
  fontStyle?: string;
  textDecoration?: string;
  color?: string;
  backgroundColor?: string;
  backgroundGradient?: string;
  textAlign?: 'left' | 'center' | 'right' | 'justify';
  lineHeight?: number;
  letterSpacing?: number;
  padding?: number;
  borderRadius?: string;
  borderColor?: string;
  borderWidth?: number;
  opacity?: number;
  rotation?: number;
}

export interface DocumentElement {
  id: string;
  type: 'text' | 'image' | 'shape' | 'stat-cards' | 'table' | 'header' | 'footer' | 'divider' | 'logo-card';
  semanticRole?: string;
  sharedGroupKey?: string;
  x: number;
  y: number;
  w: number;
  h: number;
  zIndex: number;
  locked?: boolean;
  text?: string;
  html?: string;
  src?: string;
  alt?: string;
  shapeKind?: 'rect' | 'pill' | 'circle-ring' | 'diagonal-stripes-teal' | 'diagonal-stripes-gray' | 'ribbon-wave' | 'accent-bar' | 'line';
  cards?: StatCardItem[];
  rows?: string[][];
  style: ElementStyle;
}

export interface DocumentPage {
  id: string;
  pageNumber: number;
  language: 'hi' | 'en';
  label: string;
  backgroundColor: string;
  elements: DocumentElement[];
}

export interface PageConfiguration {
  size: 'A4' | 'Letter' | 'Legal';
  orientation: 'portrait' | 'landscape';
  margins: { top: number; right: number; bottom: number; left: number };
  showPageNumbers?: boolean;
}

export interface EditableDocumentContent {
  pages: DocumentPage[];
}

export interface TemplateSeedDefinition {
  id: string;
  slug: string;
  templateName: string;
  categorySlug: string;
  categoryName: string;
  documentType: string;
  description: string;
  supportedLanguages: LanguageMode[];
  isBuiltIn: boolean;
  isDefault: boolean;
  pageConfiguration: PageConfiguration;
  layoutStructure: {
    gridSnapPx: number;
    themePrimary: string;
    themeAccent: string;
    headerEnabled: boolean;
    footerEnabled: boolean;
  };
  defaultContent: EditableDocumentContent;
}

function buildDaidHindiPage(): DocumentPage {
  return {
    id: 'page-hi-1',
    pageNumber: 1,
    language: 'hi',
    label: 'Page 1 · Hindi (हिन्दी)',
    backgroundColor: '#FFFFFF',
    elements: [
      {
        id: 'hi-header-bg',
        type: 'shape',
        semanticRole: 'banner',
        sharedGroupKey: 'daid-header-bg',
        x: 0,
        y: 0,
        w: 794,
        h: 60,
        zIndex: 1,
        shapeKind: 'rect',
        style: {
          backgroundColor: '#6E479E',
          backgroundGradient: 'linear-gradient(90deg, #5F3D91 0%, #8A62B2 100%)',
          borderRadius: '0px',
        },
      },
      {
        id: 'hi-nic-logo',
        type: 'image',
        semanticRole: 'logo-left',
        sharedGroupKey: 'daid-nic-logo',
        x: 16,
        y: 10,
        w: 150,
        h: 40,
        zIndex: 4,
        src: 'svg:nic-logo',
        alt: 'National Informatics Centre Logo',
        style: { borderRadius: '0px' },
      },
      {
        id: 'hi-division-heading',
        type: 'header',
        semanticRole: 'division-title',
        x: 175,
        y: 12,
        w: 445,
        h: 36,
        zIndex: 4,
        text: 'डेटा एनालिटिक्स इंफॉर्मेटिक्स डिवीजन',
        html: '<div style="font-weight:700;">डेटा एनालिटिक्स इंफॉर्मेटिक्स डिवीजन</div>',
        style: {
          fontFamily: "'Noto Sans Devanagari', sans-serif",
          fontSize: 22,
          fontWeight: '700',
          color: '#FFFFFF',
          textAlign: 'center',
          lineHeight: 1.3,
          padding: 4,
        },
      },
      {
        id: 'hi-di-logo',
        type: 'image',
        semanticRole: 'logo-right',
        sharedGroupKey: 'daid-di-logo',
        x: 632,
        y: 10,
        w: 146,
        h: 40,
        zIndex: 4,
        src: 'svg:digital-india',
        alt: 'Digital India Logo',
        style: { borderRadius: '0px' },
      },
      {
        id: 'hi-hero-blob-purple',
        type: 'shape',
        semanticRole: 'decoration',
        sharedGroupKey: 'daid-hero-blob',
        x: -28,
        y: 44,
        w: 255,
        h: 112,
        zIndex: 2,
        shapeKind: 'pill',
        style: {
          backgroundColor: '#7A52AA',
          backgroundGradient: 'linear-gradient(135deg, #684298 0%, #8D65B7 100%)',
          borderRadius: '56px',
          rotation: 26,
        },
      },
      {
        id: 'hi-hero-ring',
        type: 'shape',
        semanticRole: 'decoration',
        sharedGroupKey: 'daid-hero-ring',
        x: 74,
        y: 92,
        w: 58,
        h: 58,
        zIndex: 3,
        shapeKind: 'circle-ring',
        style: {
          backgroundColor: 'transparent',
          borderColor: '#FFFFFF',
          borderWidth: 11,
          borderRadius: '999px',
        },
      },
      {
        id: 'hi-hero-gray-pill',
        type: 'shape',
        semanticRole: 'decoration',
        sharedGroupKey: 'daid-gray-pill',
        x: 245,
        y: 50,
        w: 110,
        h: 48,
        zIndex: 1,
        shapeKind: 'pill',
        style: {
          backgroundColor: '#CFD4DA',
          borderRadius: '24px',
          rotation: -38,
        },
      },
      {
        id: 'hi-hero-teal-stripes',
        type: 'shape',
        semanticRole: 'decoration',
        sharedGroupKey: 'daid-teal-stripes',
        x: 560,
        y: 58,
        w: 245,
        h: 120,
        zIndex: 1,
        shapeKind: 'diagonal-stripes-teal',
        style: { opacity: 0.75 },
      },
      {
        id: 'hi-left-gray-stripes',
        type: 'shape',
        semanticRole: 'decoration',
        sharedGroupKey: 'daid-left-stripes',
        x: -36,
        y: 170,
        w: 96,
        h: 140,
        zIndex: 1,
        shapeKind: 'diagonal-stripes-gray',
        style: { opacity: 0.45 },
      },
      {
        id: 'hi-newsletter-title',
        type: 'text',
        semanticRole: 'title',
        x: 325,
        y: 74,
        w: 350,
        h: 50,
        zIndex: 5,
        text: 'त्रैमासिक पत्रिका',
        html: '<div style="font-weight:700;">त्रैमासिक पत्रिका</div>',
        style: {
          fontFamily: "'Noto Sans Devanagari', sans-serif",
          fontSize: 34,
          fontWeight: '700',
          color: '#734E9E',
          textAlign: 'center',
          lineHeight: 1.2,
          padding: 2,
        },
      },
      {
        id: 'hi-period-badge',
        type: 'text',
        semanticRole: 'period-badge',
        x: 348,
        y: 128,
        w: 304,
        h: 40,
        zIndex: 5,
        text: 'जनवरी – मार्च 2026',
        html: '<div style="font-weight:700;">जनवरी – मार्च 2026</div>',
        style: {
          fontFamily: "'Noto Sans Devanagari', sans-serif",
          fontSize: 20,
          fontWeight: '700',
          color: '#FFFFFF',
          backgroundColor: '#8B62B3',
          textAlign: 'center',
          lineHeight: 1.45,
          padding: 6,
          borderRadius: '20px',
        },
      },
      {
        id: 'hi-prayas-logo-card',
        type: 'logo-card',
        semanticRole: 'logo-card',
        sharedGroupKey: 'daid-prayas-card',
        x: 24,
        y: 224,
        w: 152,
        h: 64,
        zIndex: 4,
        src: 'svg:prayas-logo',
        alt: 'PRAYAS Logo',
        style: {
          backgroundColor: '#FFFFFF',
          borderColor: '#9E82C4',
          borderWidth: 1.5,
          borderRadius: '10px',
          padding: 8,
        },
      },
      {
        id: 'hi-prayas-body',
        type: 'text',
        semanticRole: 'body',
        x: 192,
        y: 218,
        w: 574,
        h: 238,
        zIndex: 4,
        text: 'प्रयास पोर्टल “डैशबोर्ड ऑफ डैशबोर्ड्स”, जिसे प्रधानमंत्री कार्यालय के मार्गदर्शन में विकसित किया गया है।',
        html: `<p style="margin:0 0 10px 0;">प्रयास पोर्टल “डैशबोर्ड ऑफ डैशबोर्ड्स”, जिसे प्रधानमंत्री कार्यालय के मार्गदर्शन में विकसित किया गया है। यह पोर्टल भारत सरकार की प्रमुख एवं महत्वपूर्ण योजनाओं की समीक्षा के लिए केंद्रीकृत एवं एकीकृत प्लेटफॉर्म है। यह मंत्रालयों और विभागों के आई.टी सिस्टम से ए.पी.आई. (एप्लिकेशन प्रोग्रामिंग इंटरफ़ेस) के माध्यम से एकीकृत है, जिसके द्वारा यह सिंगल सोर्स ऑफ ट्रुथ की अवधारणा को स्थापित करता है। प्रयास पोर्टल, मानकीकृत प्रारूप में योजनाओं की प्रगति को विभिन्न रूपों में दर्शाता है, जिसमें योजनाओं का संक्षिप्त, मानचित्र और समयानुसार क्रमबद्ध विवरण शामिल है।</p>
<div style="color:#6F489E;font-weight:700;font-size:14px;margin:8px 0 6px 0;">» नई सुविधाएं</div>
<ul style="margin:0;padding-left:18px;">
<li style="margin-bottom:5px;">प्रयास पोर्टल पर <strong>194 योजनाओं के लिए हिंदी भाषा में डैशबोर्ड</strong> उपलब्ध कराए गए हैं, जिससे विभाग की योजनाओं की प्रगति की समीक्षा बहुभाषी रूप में सरल और उपयोगी हो गई है।</li>
<li>राज्यों के अनुसार प्रयास पोर्टल पर उपलब्ध योजनाओं की संख्या को एक ही जगह पर आसानी से देखा जा सकता है। ड्रिल-डाउन विकल्प की मदद से राज्यों और जिलों की अलग-अलग स्तर पर विस्तार से जानकारी प्राप्त करने का प्रावधान उपलब्ध है।</li>
</ul>`,
        style: {
          fontFamily: "'Noto Sans Devanagari', sans-serif",
          fontSize: 12.2,
          fontWeight: '400',
          color: '#232834',
          textAlign: 'justify',
          lineHeight: 1.52,
          padding: 4,
        },
      },
      {
        id: 'hi-edge-blob-left',
        type: 'shape',
        semanticRole: 'decoration',
        sharedGroupKey: 'daid-mid-edge-left',
        x: -26,
        y: 486,
        w: 84,
        h: 48,
        zIndex: 2,
        shapeKind: 'pill',
        style: { backgroundColor: '#7B52AB', borderRadius: '24px', rotation: 35 },
      },
      {
        id: 'hi-edge-ring-left',
        type: 'shape',
        semanticRole: 'decoration',
        sharedGroupKey: 'daid-mid-ring-left',
        x: 24,
        y: 526,
        w: 22,
        h: 22,
        zIndex: 3,
        shapeKind: 'circle-ring',
        style: { backgroundColor: 'transparent', borderColor: '#FFFFFF', borderWidth: 4, borderRadius: '999px' },
      },
      {
        id: 'hi-edge-pink-left',
        type: 'shape',
        semanticRole: 'decoration',
        sharedGroupKey: 'daid-mid-pink-left',
        x: -14,
        y: 562,
        w: 76,
        h: 18,
        zIndex: 2,
        shapeKind: 'pill',
        style: { backgroundColor: '#EE689A', borderRadius: '9px', rotation: 35 },
      },
      {
        id: 'hi-edge-blob-right',
        type: 'shape',
        semanticRole: 'decoration',
        sharedGroupKey: 'daid-mid-edge-right',
        x: 734,
        y: 472,
        w: 86,
        h: 44,
        zIndex: 2,
        shapeKind: 'pill',
        style: { backgroundColor: '#7B52AB', borderRadius: '22px', rotation: -35 },
      },
      {
        id: 'hi-edge-pink-right',
        type: 'shape',
        semanticRole: 'decoration',
        sharedGroupKey: 'daid-mid-pink-right',
        x: 722,
        y: 528,
        w: 94,
        h: 54,
        zIndex: 2,
        shapeKind: 'pill',
        style: { backgroundColor: '#EE689A', borderRadius: '27px', rotation: -35 },
      },
      {
        id: 'hi-stat-cards',
        type: 'stat-cards',
        semanticRole: 'stat-cards',
        sharedGroupKey: 'daid-stat-cards',
        x: 78,
        y: 472,
        w: 638,
        h: 148,
        zIndex: 4,
        cards: [
          { id: 'c1', iconKey: 'pie', iconColor: '#C83B54', label: 'सेक्टर', value: '07' },
          { id: 'c2', iconKey: 'building', iconColor: '#6D4294', label: 'मंत्रालय एवं विभाग', value: '61' },
          { id: 'c3', iconKey: 'network', iconColor: '#D63E4F', label: 'योजनाएं', value: '194' },
          { id: 'c4', iconKey: 'kpi', iconColor: '#13A3A3', label: 'संकेतक (के.पी.आई)', value: '1240' },
        ],
        style: {
          fontFamily: "'Noto Sans Devanagari', sans-serif",
          fontSize: 13,
          color: '#1F2430',
          backgroundGradient: 'linear-gradient(90deg, #8B5BB0 0%, #D96497 55%, #8D5DB2 100%)',
        },
      },
      {
        id: 'hi-bottom-gray-stripes',
        type: 'shape',
        semanticRole: 'decoration',
        sharedGroupKey: 'daid-bottom-stripes',
        x: -24,
        y: 888,
        w: 185,
        h: 170,
        zIndex: 1,
        shapeKind: 'diagonal-stripes-gray',
        style: { opacity: 0.48 },
      },
      {
        id: 'hi-vias-logo-card',
        type: 'logo-card',
        semanticRole: 'logo-card',
        sharedGroupKey: 'daid-vias-card',
        x: 24,
        y: 650,
        w: 152,
        h: 68,
        zIndex: 4,
        src: 'svg:vias-logo',
        alt: 'ViAS Logo',
        style: {
          backgroundColor: '#FFFFFF',
          borderColor: '#9E82C4',
          borderWidth: 1.5,
          borderRadius: '10px',
          padding: 8,
        },
      },
      {
        id: 'hi-vias-body',
        type: 'text',
        semanticRole: 'body',
        x: 192,
        y: 642,
        w: 574,
        h: 416,
        zIndex: 4,
        text: 'विजुअलाइज़ेशन एंड एनालिटिक्स सर्विसेज (व्यास), एन.आई.सी द्वारा विकसित...',
        html: `<p style="margin:0 0 10px 0;">विजुअलाइज़ेशन एंड एनालिटिक्स सर्विसेज (व्यास), एन.आई.सी द्वारा विकसित, एक विजुअलाइज़ेशन और एनालिटिक्स सेवाएँ उपलब्ध कराने के लिए एक महत्वपूर्ण और बहुमुखी टूल है, जो डेटा संग्रह, रूपांतरण, विजुअलाइज़ेशन से लेकर डैशबोर्डिंग तक एंड-टू-एंड डेटा विजुअलाइज़ेशन और एनालिटिक्स से संबंधित डैशबोर्ड बनाने में सहायता करता है।</p>
<div style="color:#6F489E;font-weight:700;font-size:14px;margin:8px 0 5px 0;">» नई सुविधाएं</div>
<ul style="margin:0 0 8px 0;padding-left:18px;">
<li>अपलोड फ़ाइल के साइज, पंक्तियों और स्तंभों की संख्या के लिए कॉन्फ़िगरेबल सीमाएं निर्धारित करने का प्रावधान</li>
<li>आसान स्क्रिप्ट्स के जरिए इंस्टॉलेशन</li>
<li>GIS-आधारित मानचित्र का त्वरित प्रदर्शन</li>
<li>व्यास डेमो पोर्टल का परिचय प्रमाणीकरण (Parichay authentication)</li>
</ul>
<div style="color:#6F489E;font-weight:700;font-size:14px;margin:8px 0 5px 0;">» नए परिनियोजन (डिप्लॉयमेंट्स)</div>
<ol style="margin:0 0 8px 0;padding-left:20px;">
<li>भूमि संसाधन विभाग, ग्रामीण विकास मंत्रालय</li>
<li>उच्च शिक्षा विभाग, पश्चिम बंगाल</li>
<li>महाराष्ट्र राज्य पुलिस</li>
</ol>
<div style="color:#6F489E;font-weight:700;font-size:14px;margin:8px 0 5px 0;">» अन्य महत्वपूर्ण गतिविधियाँ</div>
<ul style="margin:0;padding-left:18px;">
<li>पश्चिम बंगाल, पंजाब और मध्य प्रदेश के एन.आई.सी राज्य व जिला अधिकारियों एवं भूमि संसाधन इंफॉर्मेटिक्स सिस्टम डिवीजन, संस्कृति मंत्रालय के इंफॉर्मेटिक्स डिवीजन, स्वास्थ्य एवं परिवार कल्याण मंत्रालय डिवीजन तथा महाराष्ट्र राज्य पुलिस विभाग के अधिकारियों को व्यास से संबंधित विस्तृत जानकारी एवं प्रशिक्षण दिया गया।</li>
</ul>`,
        style: {
          fontFamily: "'Noto Sans Devanagari', sans-serif",
          fontSize: 12.1,
          fontWeight: '400',
          color: '#232834',
          textAlign: 'justify',
          lineHeight: 1.5,
          padding: 4,
        },
      },
      {
        id: 'hi-footer-bg',
        type: 'shape',
        semanticRole: 'footer',
        sharedGroupKey: 'daid-footer-bg',
        x: 0,
        y: 1079,
        w: 794,
        h: 44,
        zIndex: 2,
        shapeKind: 'rect',
        style: {
          backgroundColor: '#6E479E',
          backgroundGradient: 'linear-gradient(90deg, #5F3D91 0%, #8A62B2 100%)',
        },
      },
      {
        id: 'hi-footer-text',
        type: 'footer',
        semanticRole: 'footer',
        x: 24,
        y: 1085,
        w: 746,
        h: 32,
        zIndex: 5,
        text: 'डेटा एनालिटिक्स इंफॉर्मेटिक्स डिवीजन  |  011-24305708  |  nic-davd@nic.in',
        html: '<div style="display:flex;justify-content:space-between;align-items:center;font-weight:600;"><span>📊 डेटा एनालिटिक्स इंफॉर्मेटिक्स डिवीजन</span><span>|</span><span>📞 011-24305708</span><span>|</span><span>✉️ nic-davd@nic.in</span></div>',
        style: {
          fontFamily: "'Noto Sans Devanagari', sans-serif",
          fontSize: 13.5,
          fontWeight: '600',
          color: '#FFFFFF',
          textAlign: 'center',
          lineHeight: 1.4,
          padding: 4,
        },
      },
    ],
  };
}

function buildDaidEnglishPage(): DocumentPage {
  return {
    id: 'page-en-2',
    pageNumber: 2,
    language: 'en',
    label: 'Page 2 · English',
    backgroundColor: '#FFFFFF',
    elements: [
      {
        id: 'en-header-bg',
        type: 'shape',
        semanticRole: 'banner',
        sharedGroupKey: 'daid-header-bg',
        x: 0,
        y: 0,
        w: 794,
        h: 60,
        zIndex: 1,
        shapeKind: 'rect',
        style: {
          backgroundColor: '#6E479E',
          backgroundGradient: 'linear-gradient(90deg, #5F3D91 0%, #8A62B2 100%)',
          borderRadius: '0px',
        },
      },
      {
        id: 'en-nic-logo',
        type: 'image',
        semanticRole: 'logo-left',
        sharedGroupKey: 'daid-nic-logo',
        x: 16,
        y: 10,
        w: 150,
        h: 40,
        zIndex: 4,
        src: 'svg:nic-logo',
        alt: 'National Informatics Centre Logo',
        style: { borderRadius: '0px' },
      },
      {
        id: 'en-division-heading',
        type: 'header',
        semanticRole: 'division-title',
        x: 175,
        y: 12,
        w: 445,
        h: 36,
        zIndex: 4,
        text: 'Data Analytics Informatics Division',
        html: '<div style="font-weight:700;">Data Analytics Informatics Division</div>',
        style: {
          fontFamily: "'Plus Jakarta Sans', sans-serif",
          fontSize: 21,
          fontWeight: '700',
          color: '#FFFFFF',
          textAlign: 'center',
          lineHeight: 1.35,
          padding: 4,
        },
      },
      {
        id: 'en-di-logo',
        type: 'image',
        semanticRole: 'logo-right',
        sharedGroupKey: 'daid-di-logo',
        x: 632,
        y: 10,
        w: 146,
        h: 40,
        zIndex: 4,
        src: 'svg:digital-india',
        alt: 'Digital India Logo',
        style: { borderRadius: '0px' },
      },
      {
        id: 'en-hero-blob-purple',
        type: 'shape',
        semanticRole: 'decoration',
        sharedGroupKey: 'daid-hero-blob',
        x: -28,
        y: 44,
        w: 255,
        h: 112,
        zIndex: 2,
        shapeKind: 'pill',
        style: {
          backgroundColor: '#7A52AA',
          backgroundGradient: 'linear-gradient(135deg, #684298 0%, #8D65B7 100%)',
          borderRadius: '56px',
          rotation: 26,
        },
      },
      {
        id: 'en-hero-ring',
        type: 'shape',
        semanticRole: 'decoration',
        sharedGroupKey: 'daid-hero-ring',
        x: 74,
        y: 92,
        w: 58,
        h: 58,
        zIndex: 3,
        shapeKind: 'circle-ring',
        style: {
          backgroundColor: 'transparent',
          borderColor: '#FFFFFF',
          borderWidth: 11,
          borderRadius: '999px',
        },
      },
      {
        id: 'en-hero-gray-pill',
        type: 'shape',
        semanticRole: 'decoration',
        sharedGroupKey: 'daid-gray-pill',
        x: 245,
        y: 50,
        w: 110,
        h: 48,
        zIndex: 1,
        shapeKind: 'pill',
        style: {
          backgroundColor: '#CFD4DA',
          borderRadius: '24px',
          rotation: -38,
        },
      },
      {
        id: 'en-hero-teal-stripes',
        type: 'shape',
        semanticRole: 'decoration',
        sharedGroupKey: 'daid-teal-stripes',
        x: 560,
        y: 58,
        w: 245,
        h: 120,
        zIndex: 1,
        shapeKind: 'diagonal-stripes-teal',
        style: { opacity: 0.75 },
      },
      {
        id: 'en-left-gray-stripes',
        type: 'shape',
        semanticRole: 'decoration',
        sharedGroupKey: 'daid-left-stripes',
        x: -36,
        y: 170,
        w: 96,
        h: 140,
        zIndex: 1,
        shapeKind: 'diagonal-stripes-gray',
        style: { opacity: 0.45 },
      },
      {
        id: 'en-newsletter-title',
        type: 'text',
        semanticRole: 'title',
        x: 325,
        y: 72,
        w: 350,
        h: 50,
        zIndex: 5,
        text: 'Newsletter',
        html: '<div style="font-weight:700;">Newsletter</div>',
        style: {
          fontFamily: "'Plus Jakarta Sans', sans-serif",
          fontSize: 36,
          fontWeight: '700',
          color: '#734E9E',
          textAlign: 'center',
          lineHeight: 1.15,
          padding: 2,
        },
      },
      {
        id: 'en-period-badge',
        type: 'text',
        semanticRole: 'period-badge',
        x: 342,
        y: 128,
        w: 316,
        h: 40,
        zIndex: 5,
        text: 'January - March 2026',
        html: '<div style="font-weight:700;">January - March 2026</div>',
        style: {
          fontFamily: "'Plus Jakarta Sans', sans-serif",
          fontSize: 20,
          fontWeight: '700',
          color: '#FFFFFF',
          backgroundColor: '#8B62B3',
          textAlign: 'center',
          lineHeight: 1.45,
          padding: 6,
          borderRadius: '20px',
        },
      },
      {
        id: 'en-prayas-logo-card',
        type: 'logo-card',
        semanticRole: 'logo-card',
        sharedGroupKey: 'daid-prayas-card',
        x: 24,
        y: 224,
        w: 152,
        h: 64,
        zIndex: 4,
        src: 'svg:prayas-logo',
        alt: 'PRAYAS Logo',
        style: {
          backgroundColor: '#FFFFFF',
          borderColor: '#9E82C4',
          borderWidth: 1.5,
          borderRadius: '10px',
          padding: 8,
        },
      },
      {
        id: 'en-prayas-body',
        type: 'text',
        semanticRole: 'body',
        x: 192,
        y: 218,
        w: 574,
        h: 238,
        zIndex: 4,
        text: 'PRAYAS – A Dashboard of Dashboards, developed under the guidance of the Prime Minister’s Office...',
        html: `<p style="margin:0 0 10px 0;">PRAYAS – A Dashboard of Dashboards, developed under the guidance of the Prime Minister’s Office, is a centralized &amp; unified platform, monitoring GoI flagship schemes. Integrated via APIs from Ministry and Department IT systems, establishing a single source of truth, offering interactive visualizations in a standardized format with Overview, Map view, and Time Series view of schemes.</p>
<div style="color:#6F489E;font-weight:700;font-size:14px;margin:8px 0 6px 0;">» Enhancements</div>
<ul style="margin:0;padding-left:18px;">
<li style="margin-bottom:5px;">Hindi language dashboards for 194 schemes on PRAYAS to support multilingual functionality and enhance accessibility</li>
<li>State-wise scheme counts at a glance with a drill-down feature to explore details across multiple levels (State, District, etc.)</li>
</ul>`,
        style: {
          fontFamily: "'DM Sans', sans-serif",
          fontSize: 12.2,
          fontWeight: '400',
          color: '#232834',
          textAlign: 'justify',
          lineHeight: 1.5,
          padding: 4,
        },
      },
      {
        id: 'en-edge-blob-left',
        type: 'shape',
        semanticRole: 'decoration',
        sharedGroupKey: 'daid-mid-edge-left',
        x: -26,
        y: 486,
        w: 84,
        h: 48,
        zIndex: 2,
        shapeKind: 'pill',
        style: { backgroundColor: '#7B52AB', borderRadius: '24px', rotation: 35 },
      },
      {
        id: 'en-edge-ring-left',
        type: 'shape',
        semanticRole: 'decoration',
        sharedGroupKey: 'daid-mid-ring-left',
        x: 24,
        y: 526,
        w: 22,
        h: 22,
        zIndex: 3,
        shapeKind: 'circle-ring',
        style: { backgroundColor: 'transparent', borderColor: '#FFFFFF', borderWidth: 4, borderRadius: '999px' },
      },
      {
        id: 'en-edge-pink-left',
        type: 'shape',
        semanticRole: 'decoration',
        sharedGroupKey: 'daid-mid-pink-left',
        x: -14,
        y: 562,
        w: 76,
        h: 18,
        zIndex: 2,
        shapeKind: 'pill',
        style: { backgroundColor: '#EE689A', borderRadius: '9px', rotation: 35 },
      },
      {
        id: 'en-edge-blob-right',
        type: 'shape',
        semanticRole: 'decoration',
        sharedGroupKey: 'daid-mid-edge-right',
        x: 734,
        y: 472,
        w: 86,
        h: 44,
        zIndex: 2,
        shapeKind: 'pill',
        style: { backgroundColor: '#7B52AB', borderRadius: '22px', rotation: -35 },
      },
      {
        id: 'en-edge-pink-right',
        type: 'shape',
        semanticRole: 'decoration',
        sharedGroupKey: 'daid-mid-pink-right',
        x: 722,
        y: 528,
        w: 94,
        h: 54,
        zIndex: 2,
        shapeKind: 'pill',
        style: { backgroundColor: '#EE689A', borderRadius: '27px', rotation: -35 },
      },
      {
        id: 'en-stat-cards',
        type: 'stat-cards',
        semanticRole: 'stat-cards',
        sharedGroupKey: 'daid-stat-cards',
        x: 78,
        y: 472,
        w: 638,
        h: 148,
        zIndex: 4,
        cards: [
          { id: 'c1', iconKey: 'pie', iconColor: '#C83B54', label: 'Sectors', value: '07' },
          { id: 'c2', iconKey: 'building', iconColor: '#6D4294', label: 'Min. & Dept.', value: '61' },
          { id: 'c3', iconKey: 'network', iconColor: '#D63E4F', label: 'Schemes', value: '194' },
          { id: 'c4', iconKey: 'kpi', iconColor: '#13A3A3', label: 'Indicators', value: '1240' },
        ],
        style: {
          fontFamily: "'DM Sans', sans-serif",
          fontSize: 13,
          color: '#1F2430',
          backgroundGradient: 'linear-gradient(90deg, #8B5BB0 0%, #D96497 55%, #8D5DB2 100%)',
        },
      },
      {
        id: 'en-bottom-gray-stripes',
        type: 'shape',
        semanticRole: 'decoration',
        sharedGroupKey: 'daid-bottom-stripes',
        x: -24,
        y: 888,
        w: 185,
        h: 170,
        zIndex: 1,
        shapeKind: 'diagonal-stripes-gray',
        style: { opacity: 0.48 },
      },
      {
        id: 'en-vias-logo-card',
        type: 'logo-card',
        semanticRole: 'logo-card',
        sharedGroupKey: 'daid-vias-card',
        x: 24,
        y: 650,
        w: 152,
        h: 68,
        zIndex: 4,
        src: 'svg:vias-logo',
        alt: 'ViAS Logo',
        style: {
          backgroundColor: '#FFFFFF',
          borderColor: '#9E82C4',
          borderWidth: 1.5,
          borderRadius: '10px',
          padding: 8,
        },
      },
      {
        id: 'en-vias-body',
        type: 'text',
        semanticRole: 'body',
        x: 192,
        y: 642,
        w: 574,
        h: 416,
        zIndex: 4,
        text: 'Visualization and Analytics Services (ViAS) is a powerful & versatile tool...',
        html: `<p style="margin:0 0 10px 0;"><strong>Visualization and Analytics Services (ViAS)</strong> is a powerful &amp; versatile tool for providing end-to-end data visualization &amp; analytics services from data collection, transformation, visualization to dashboarding.</p>
<div style="color:#6F489E;font-weight:700;font-size:14px;margin:8px 0 5px 0;">» Enhancements</div>
<ul style="margin:0 0 8px 0;padding-left:18px;">
<li>Configurable Limits for upload file size, number of rows and columns</li>
<li>Simplified Deployment through user-friendly deployment scripts</li>
<li>Enhanced performance of GIS-based charts for faster rendering</li>
<li>Enabled Parichay authentication on the ViAS demo portal</li>
</ul>
<div style="color:#6F489E;font-weight:700;font-size:14px;margin:8px 0 5px 0;">» New Deployments</div>
<ol style="margin:0 0 8px 0;padding-left:20px;">
<li>Department of Land Resources, Ministry of Rural Development</li>
<li>Higher Education Department, Government of West Bengal</li>
<li>Maharashtra State Police</li>
</ol>
<div style="color:#6F489E;font-weight:700;font-size:14px;margin:8px 0 5px 0;">» Outreach Activities</div>
<ul style="margin:0;padding-left:18px;">
<li>ViAS Demonstration given to NIC State and District officials of West Bengal, Punjab, Madhya Pradesh and NIC Officials of Land Resource Informatics System Division, Ministry of Culture Informatics Division, Ministry of Health and Family Welfare Division and Officials of Maharashtra State Police Department</li>
</ul>`,
        style: {
          fontFamily: "'DM Sans', sans-serif",
          fontSize: 12.1,
          fontWeight: '400',
          color: '#232834',
          textAlign: 'justify',
          lineHeight: 1.5,
          padding: 4,
        },
      },
      {
        id: 'en-footer-bg',
        type: 'shape',
        semanticRole: 'footer',
        sharedGroupKey: 'daid-footer-bg',
        x: 0,
        y: 1079,
        w: 794,
        h: 44,
        zIndex: 2,
        shapeKind: 'rect',
        style: {
          backgroundColor: '#6E479E',
          backgroundGradient: 'linear-gradient(90deg, #5F3D91 0%, #8A62B2 100%)',
        },
      },
      {
        id: 'en-footer-text',
        type: 'footer',
        semanticRole: 'footer',
        x: 24,
        y: 1085,
        w: 746,
        h: 32,
        zIndex: 5,
        text: 'Data Analytics (DA) Informatics Division  |  011-24305708  |  nic-davd@nic.in',
        html: '<div style="display:flex;justify-content:space-between;align-items:center;font-weight:600;"><span>📊 Data Analytics (DA) Informatics Division</span><span>|</span><span>📞 011-24305708</span><span>|</span><span>✉️ nic-davd@nic.in</span></div>',
        style: {
          fontFamily: "'Plus Jakarta Sans', sans-serif",
          fontSize: 13.5,
          fontWeight: '600',
          color: '#FFFFFF',
          textAlign: 'center',
          lineHeight: 1.4,
          padding: 4,
        },
      },
    ],
  };
}

function makeFormalCorrespondenceElements(opts: {
  lang: 'en' | 'hi';
  accent: string;
  headerTitle: string;
  subHeader: string;
  docBadge: string;
  refLine: string;
  dateLine: string;
  recipientHtml: string;
  subjectHtml: string;
  bodyHtml: string;
  signoffHtml: string;
  footerText: string;
  tableRows?: string[][];
}): DocumentElement[] {
  const font = opts.lang === 'hi' ? "'Noto Sans Devanagari', sans-serif" : "'DM Sans', sans-serif";
  const displayFont = opts.lang === 'hi' ? "'Noto Serif Devanagari', serif" : "'Plus Jakarta Sans', sans-serif";
  const elements: DocumentElement[] = [
    {
      id: `${opts.lang}-top-bar`,
      type: 'shape',
      semanticRole: 'banner',
      x: 0,
      y: 0,
      w: 794,
      h: 8,
      zIndex: 1,
      shapeKind: 'rect',
      style: { backgroundColor: opts.accent },
    },
    {
      id: `${opts.lang}-logo`,
      type: 'image',
      semanticRole: 'logo-left',
      x: 48,
      y: 28,
      w: 132,
      h: 42,
      zIndex: 3,
      src: 'svg:nic-logo-dark',
      alt: 'Department Emblem',
      style: {},
    },
    {
      id: `${opts.lang}-letterhead`,
      type: 'header',
      semanticRole: 'division-title',
      x: 196,
      y: 26,
      w: 550,
      h: 58,
      zIndex: 3,
      text: opts.headerTitle,
      html: `<div style="font-weight:700;font-size:18px;color:#0F172A;">${opts.headerTitle}</div><div style="font-size:12.5px;color:#475569;margin-top:2px;">${opts.subHeader}</div>`,
      style: {
        fontFamily: displayFont,
        fontSize: 16,
        fontWeight: '700',
        color: '#0F172A',
        textAlign: 'right',
        lineHeight: 1.35,
        padding: 4,
      },
    },
    {
      id: `${opts.lang}-rule-1`,
      type: 'divider',
      semanticRole: 'decoration',
      x: 48,
      y: 94,
      w: 698,
      h: 2,
      zIndex: 2,
      shapeKind: 'line',
      style: { backgroundColor: opts.accent },
    },
    {
      id: `${opts.lang}-badge`,
      type: 'text',
      semanticRole: 'title',
      x: 48,
      y: 112,
      w: 698,
      h: 36,
      zIndex: 3,
      text: opts.docBadge,
      html: `<div style="font-weight:700;letter-spacing:0.04em;">${opts.docBadge}</div>`,
      style: {
        fontFamily: displayFont,
        fontSize: 17,
        fontWeight: '700',
        color: opts.accent,
        textAlign: 'center',
        lineHeight: 1.4,
        padding: 4,
      },
    },
    {
      id: `${opts.lang}-ref`,
      type: 'text',
      semanticRole: 'period-badge',
      x: 48,
      y: 158,
      w: 440,
      h: 28,
      zIndex: 3,
      text: opts.refLine,
      html: `<div><strong>${opts.refLine}</strong></div>`,
      style: { fontFamily: font, fontSize: 12.5, color: '#334155', textAlign: 'left', lineHeight: 1.4, padding: 2 },
    },
    {
      id: `${opts.lang}-date`,
      type: 'text',
      semanticRole: 'period-badge',
      x: 500,
      y: 158,
      w: 246,
      h: 28,
      zIndex: 3,
      text: opts.dateLine,
      html: `<div><strong>${opts.dateLine}</strong></div>`,
      style: { fontFamily: font, fontSize: 12.5, color: '#334155', textAlign: 'right', lineHeight: 1.4, padding: 2 },
    },
    {
      id: `${opts.lang}-recipient`,
      type: 'text',
      semanticRole: 'salutation',
      x: 48,
      y: 202,
      w: 698,
      h: 92,
      zIndex: 3,
      text: 'Recipient Block',
      html: opts.recipientHtml,
      style: { fontFamily: font, fontSize: 13.5, color: '#1E293B', textAlign: 'left', lineHeight: 1.55, padding: 4 },
    },
    {
      id: `${opts.lang}-subject`,
      type: 'text',
      semanticRole: 'subject',
      x: 48,
      y: 304,
      w: 698,
      h: 48,
      zIndex: 3,
      text: 'Subject',
      html: opts.subjectHtml,
      style: {
        fontFamily: font,
        fontSize: 13.5,
        fontWeight: '600',
        color: '#0F172A',
        backgroundColor: '#F8FAFC',
        borderColor: '#E2E8F0',
        borderWidth: 1,
        borderRadius: '4px',
        textAlign: 'left',
        lineHeight: 1.5,
        padding: 10,
      },
    },
    {
      id: `${opts.lang}-body`,
      type: 'text',
      semanticRole: 'body',
      x: 48,
      y: 368,
      w: 698,
      h: opts.tableRows ? 260 : 410,
      zIndex: 3,
      text: 'Letter body',
      html: opts.bodyHtml,
      style: { fontFamily: font, fontSize: 13.5, color: '#1E293B', textAlign: 'justify', lineHeight: 1.65, padding: 4 },
    },
  ];

  if (opts.tableRows) {
    elements.push({
      id: `${opts.lang}-table`,
      type: 'table',
      semanticRole: 'table',
      x: 48,
      y: 640,
      w: 698,
      h: 150,
      zIndex: 3,
      rows: opts.tableRows,
      style: { fontFamily: font, fontSize: 12.5, color: '#1E293B', borderColor: '#CBD5E1' },
    });
  }

  elements.push(
    {
      id: `${opts.lang}-signoff`,
      type: 'text',
      semanticRole: 'signoff',
      x: 430,
      y: 830,
      w: 316,
      h: 135,
      zIndex: 3,
      text: 'Signature Block',
      html: opts.signoffHtml,
      style: { fontFamily: font, fontSize: 13, color: '#0F172A', textAlign: 'right', lineHeight: 1.55, padding: 6 },
    },
    {
      id: `${opts.lang}-footer-rule`,
      type: 'divider',
      semanticRole: 'decoration',
      x: 48,
      y: 1052,
      w: 698,
      h: 1,
      zIndex: 2,
      shapeKind: 'line',
      style: { backgroundColor: '#CBD5E1' },
    },
    {
      id: `${opts.lang}-footer`,
      type: 'footer',
      semanticRole: 'footer',
      x: 48,
      y: 1062,
      w: 698,
      h: 36,
      zIndex: 3,
      text: opts.footerText,
      html: `<div>${opts.footerText}</div>`,
      style: { fontFamily: font, fontSize: 11.5, color: '#64748B', textAlign: 'center', lineHeight: 1.4, padding: 4 },
    }
  );

  return elements;
}

export const BUILT_IN_TEMPLATES: TemplateSeedDefinition[] = [
  {
    id: '11111111-1111-4111-8111-111111111101',
    slug: 'daid-bilingual-newsletter',
    templateName: 'DAID Bilingual Newsletter',
    categorySlug: 'newsletter',
    categoryName: 'Newsletter',
    documentType: 'Bilingual Newsletter',
    description:
      'Two-page Hindi & English quarterly newsletter modeled on the DAID January–March 2026 publication with PRAYAS, ViAS, statistical ribbon cards, and NIC/Digital India headers.',
    supportedLanguages: ['bilingual', 'hi', 'en'],
    isBuiltIn: true,
    isDefault: true,
    pageConfiguration: {
      size: 'A4',
      orientation: 'portrait',
      margins: { top: 0, right: 0, bottom: 0, left: 0 },
      showPageNumbers: false,
    },
    layoutStructure: {
      gridSnapPx: 4,
      themePrimary: '#6E479E',
      themeAccent: '#EE689A',
      headerEnabled: true,
      footerEnabled: true,
    },
    defaultContent: {
      pages: [buildDaidHindiPage(), buildDaidEnglishPage()],
    },
  },
  {
    id: '11111111-1111-4111-8111-111111111102',
    slug: 'official-government-letter',
    templateName: 'Official Government Letter',
    categorySlug: 'government',
    categoryName: 'Government & Official',
    documentType: 'Official Government Letter',
    description:
      'Structured Ministry / NIC official correspondence format with File Reference, bilingual heading support, recipient block, subject band, and authorized signatory section.',
    supportedLanguages: ['en', 'hi', 'bilingual'],
    isBuiltIn: true,
    isDefault: false,
    pageConfiguration: { size: 'A4', orientation: 'portrait', margins: { top: 15, right: 15, bottom: 15, left: 15 }, showPageNumbers: true },
    layoutStructure: { gridSnapPx: 8, themePrimary: '#1E3A8A', themeAccent: '#B45309', headerEnabled: true, footerEnabled: true },
    defaultContent: {
      pages: [
        {
          id: 'gov-en-1',
          pageNumber: 1,
          language: 'en',
          label: 'Page 1 · Official Letter (English)',
          backgroundColor: '#FFFFFF',
          elements: makeFormalCorrespondenceElements({
            lang: 'en',
            accent: '#1E3A8A',
            headerTitle: 'Government of India · Data Analytics Informatics Division',
            subHeader: 'National Informatics Centre, A-Block, CGO Complex, Lodhi Road, New Delhi - 110003',
            docBadge: 'OFFICIAL CORRESPONDENCE',
            refLine: 'File No.: NIC/DAID/2026/041',
            dateLine: 'Date: 15 March 2026',
            recipientHtml: '<strong>To,</strong><br/>The State Informatics Officers &amp; Division Heads,<br/>All State Centres, National Informatics Centre',
            subjectHtml: '<strong>Subject:</strong> Rollout of Multilingual Analytics Dashboards and Updated Deployment Guidelines.',
            bodyHtml: `<p style="margin:0 0 12px 0;">Sir / Madam,</p>
<p style="margin:0 0 12px 0;">With reference to the quarterly review of flagship monitoring systems, all State Centres are hereby informed that multilingual Hindi-English dashboard modules have been provisioned on the centralized analytics portal.</p>
<p style="margin:0 0 12px 0;">2. Divisions onboarding new schemes are requested to adhere to the standardized API schema, validate configurable upload limits, and complete security verification prior to production deployment.</p>
<p style="margin:0;">3. Nodal officers may coordinate with the Data Analytics Informatics Division for technical orientation and demonstration sessions.</p>`,
            signoffHtml: 'Yours faithfully,<br/><br/><strong>(Authorized Signatory)</strong><br/>Senior Director (IT) &amp; Head of Division<br/>Tel: 011-24305708 | Email: nic-davd@nic.in',
            footerText: 'Data Analytics Informatics Division · National Informatics Centre · New Delhi',
          }),
        },
        {
          id: 'gov-hi-2',
          pageNumber: 2,
          language: 'hi',
          label: 'Page 2 · शासकीय पत्र (हिन्दी)',
          backgroundColor: '#FFFFFF',
          elements: makeFormalCorrespondenceElements({
            lang: 'hi',
            accent: '#1E3A8A',
            headerTitle: 'भारत सरकार · डेटा एनालिटिक्स इंफॉर्मेटिक्स डिवीजन',
            subHeader: 'राष्ट्रीय सूचना विज्ञान केंद्र, ए-ब्लॉक, सीजीओ कॉम्प्लेक्स, लोधी रोड, नई दिल्ली - 110003',
            docBadge: 'शासकीय पत्राचार',
            refLine: 'फ़ाइल संख्या: NIC/DAID/2026/041',
            dateLine: 'दिनांक: 15 मार्च 2026',
            recipientHtml: '<strong>सेवा में,</strong><br/>समस्त राज्य सूचना विज्ञान अधिकारी एवं प्रभाग प्रमुख,<br/>राष्ट्रीय सूचना विज्ञान केंद्र',
            subjectHtml: '<strong>विषय:</strong> बहुभाषी एनालिटिक्स डैशबोर्ड एवं अद्यतन परिनियोजन दिशानिर्देशों का क्रियान्वयन।',
            bodyHtml: `<p style="margin:0 0 12px 0;">महोदय / महोदया,</p>
<p style="margin:0 0 12px 0;">प्रमुख योजनाओं की त्रैमासिक समीक्षा के संदर्भ में सूचित किया जाता है कि केंद्रीकृत एनालिटिक्स पोर्टल पर हिंदी एवं अंग्रेजी भाषा में बहुभाषी डैशबोर्ड मॉड्यूल उपलब्ध कराए गए हैं।</p>
<p style="margin:0 0 12px 0;">2. नई योजनाओं को जोड़ने वाले सभी प्रभागों से अनुरोध है कि वे मानकीकृत ए.पी.आई. प्रारूप का पालन करें तथा परिनियोजन से पूर्व सुरक्षा सत्यापन पूर्ण करें।</p>
<p style="margin:0;">3. तकनीकी प्रशिक्षण एवं प्रदर्शन सत्र के लिए डेटा एनालिटिक्स इंफॉर्मेटिक्स डिवीजन से समन्वय किया जा सकता है।</p>`,
            signoffHtml: 'भवदीय,<br/><br/><strong>(प्राधिकृत हस्ताक्षरकर्ता)</strong><br/>वरिष्ठ निदेशक (आईटी) एवं प्रभाग प्रमुख<br/>दूरभाष: 011-24305708 | ईमेल: nic-davd@nic.in',
            footerText: 'डेटा एनालिटिक्स इंफॉर्मेटिक्स डिवीजन · राष्ट्रीय सूचना विज्ञान केंद्र · नई दिल्ली',
          }),
        },
      ],
    },
  },
  {
    id: '11111111-1111-4111-8111-111111111103',
    slug: 'business-correspondence',
    templateName: 'Business Correspondence',
    categorySlug: 'business',
    categoryName: 'Business Correspondence',
    documentType: 'Business Correspondence',
    description: 'Clean executive correspondence layout with minimal slate typography, structured reference header, and formal signature footer.',
    supportedLanguages: ['en', 'hi', 'bilingual'],
    isBuiltIn: true,
    isDefault: false,
    pageConfiguration: { size: 'A4', orientation: 'portrait', margins: { top: 15, right: 15, bottom: 15, left: 15 }, showPageNumbers: true },
    layoutStructure: { gridSnapPx: 8, themePrimary: '#0F172A', themeAccent: '#0369A1', headerEnabled: true, footerEnabled: true },
    defaultContent: {
      pages: [
        {
          id: 'biz-en-1',
          pageNumber: 1,
          language: 'en',
          label: 'Page 1 · Business Letter',
          backgroundColor: '#FFFFFF',
          elements: makeFormalCorrespondenceElements({
            lang: 'en',
            accent: '#0F172A',
            headerTitle: 'Enterprise Analytics & Systems Directorate',
            subHeader: 'Corporate & Institutional Liaison Office · New Delhi',
            docBadge: 'FORMAL BUSINESS CORRESPONDENCE',
            refLine: 'Ref: EAD/CORR/2026/118',
            dateLine: '20 March 2026',
            recipientHtml: '<strong>Attn:</strong> Director of Operations<br/>Partner Systems &amp; Infrastructure Division<br/>New Delhi - 110001',
            subjectHtml: '<strong>Subject:</strong> Quarterly Platform Integration Milestone &amp; Service Delivery Review',
            bodyHtml: `<p style="margin:0 0 12px 0;">Dear Colleague,</p>
<p style="margin:0 0 12px 0;">We are pleased to share the operational milestone summary for Q1 2026 covering data pipeline standardization, GIS chart rendering optimization, and automated deployment scripts.</p>
<p style="margin:0;">Kindly review the enclosed deliverables schedule and confirm your team’s availability for the joint sign-off meeting next week.</p>`,
            signoffHtml: 'Sincerely,<br/><br/><strong>Program Coordinator</strong><br/>Enterprise Analytics Directorate',
            footerText: 'Enterprise Analytics & Systems Directorate · Tel: 011-24305708 · nic-davd@nic.in',
          }),
        },
      ],
    },
  },
  {
    id: '11111111-1111-4111-8111-111111111104',
    slug: 'office-memorandum',
    templateName: 'Office Memorandum',
    categorySlug: 'government',
    categoryName: 'Government & Official',
    documentType: 'Office Memorandum',
    description: 'Standard Government Office Memorandum (O.M.) with File Number, numbered directive paragraphs, and Copy-To distribution table.',
    supportedLanguages: ['en', 'hi', 'bilingual'],
    isBuiltIn: true,
    isDefault: false,
    pageConfiguration: { size: 'A4', orientation: 'portrait', margins: { top: 15, right: 15, bottom: 15, left: 15 }, showPageNumbers: true },
    layoutStructure: { gridSnapPx: 8, themePrimary: '#334155', themeAccent: '#4338CA', headerEnabled: true, footerEnabled: true },
    defaultContent: {
      pages: [
        {
          id: 'om-en-1',
          pageNumber: 1,
          language: 'en',
          label: 'Page 1 · Office Memorandum',
          backgroundColor: '#FFFFFF',
          elements: makeFormalCorrespondenceElements({
            lang: 'en',
            accent: '#4338CA',
            headerTitle: 'Data Analytics Informatics Division',
            subHeader: 'Ministry / Department Administrative Wing · New Delhi',
            docBadge: 'OFFICE MEMORANDUM / कार्यालय ज्ञापन',
            refLine: 'O.M. No.: DAID/OM/2026/09',
            dateLine: 'Dated: 18 March 2026',
            recipientHtml: '<strong>Distribution:</strong> All Section Heads, Technical Leads &amp; Nodal Officers',
            subjectHtml: '<strong>Subject:</strong> Standard Operating Procedure for Bilingual Document Archival &amp; Template Versioning.',
            bodyHtml: `<p style="margin:0 0 10px 0;">The undersigned is directed to state that all divisions shall utilize standardized bilingual templates for official quarterly newsletters, circulars, and administrative correspondence effective immediately.</p>
<p style="margin:0 0 10px 0;">2. All finalized documents must be archived in PDF/A-ready format along with editable DOCX source records.</p>`,
            tableRows: [
              ['Sl. No.', 'Division / Wing', 'Nodal Officer', 'Compliance Status'],
              ['01', 'PRAYAS Analytics Wing', 'Technical Director', 'Active'],
              ['02', 'ViAS Visualization Group', 'Joint Director', 'Active'],
              ['03', 'State Coordination Cell', 'State Informatics Officer', 'In Progress'],
            ],
            signoffHtml: '<strong>(Deputy Director General)</strong><br/>Data Analytics Informatics Division',
            footerText: 'Office Memorandum · File No. DAID/OM/2026/09 · Page 1',
          }),
        },
      ],
    },
  },
  {
    id: '11111111-1111-4111-8111-111111111105',
    slug: 'circular',
    templateName: 'Circular',
    categorySlug: 'notices',
    categoryName: 'Notices & Invitations',
    documentType: 'Circular',
    description: 'Institutional policy circular with effective date, numbered guidelines, and implementation schedule table.',
    supportedLanguages: ['en', 'hi', 'bilingual'],
    isBuiltIn: true,
    isDefault: false,
    pageConfiguration: { size: 'A4', orientation: 'portrait', margins: { top: 15, right: 15, bottom: 15, left: 15 }, showPageNumbers: true },
    layoutStructure: { gridSnapPx: 8, themePrimary: '#0F766E', themeAccent: '#0F766E', headerEnabled: true, footerEnabled: true },
    defaultContent: {
      pages: [
        {
          id: 'circ-en-1',
          pageNumber: 1,
          language: 'en',
          label: 'Page 1 · Circular',
          backgroundColor: '#FFFFFF',
          elements: makeFormalCorrespondenceElements({
            lang: 'en',
            accent: '#0F766E',
            headerTitle: 'Data Analytics Informatics Division',
            subHeader: 'National Informatics Centre · Circular Dispatch',
            docBadge: 'CIRCULAR / परिपत्र',
            refLine: 'Circular No.: DAID/CIR/2026/014',
            dateLine: 'Effective: 01 April 2026',
            recipientHtml: '<strong>To:</strong> All Division Staff, Project Teams &amp; Regional Units',
            subjectHtml: '<strong>Subject:</strong> Updated File Size, Row/Column Limits, and Parichay Authentication Guidelines.',
            bodyHtml: `<p style="margin:0 0 12px 0;">In pursuance of enhanced portal performance and security compliance, all project teams are advised to follow the updated configuration limits when uploading analytical datasets.</p>
<p style="margin:0;">Detailed deployment scripts and training handouts have been circulated to respective state and central division coordinators.</p>`,
            tableRows: [
              ['Parameter', 'Previous Limit', 'Updated Configurable Limit'],
              ['Upload File Size', '10 MB', 'Configurable up to 50 MB'],
              ['GIS Map Layers', '2 Layers', 'Multi-layer Hardware Accelerated'],
            ],
            signoffHtml: 'Issued with approval of Competent Authority<br/><br/><strong>Division Coordinator</strong>',
            footerText: 'Circular No. DAID/CIR/2026/014 · For Internal & Official Circulation',
          }),
        },
      ],
    },
  },
  {
    id: '11111111-1111-4111-8111-111111111106',
    slug: 'notice',
    templateName: 'Notice',
    categorySlug: 'notices',
    categoryName: 'Notices & Invitations',
    documentType: 'Notice',
    description: 'High-clarity official Notice layout suitable for departmental announcements, Hindi/English notifications, and bulletin boards.',
    supportedLanguages: ['en', 'hi', 'bilingual'],
    isBuiltIn: true,
    isDefault: false,
    pageConfiguration: { size: 'A4', orientation: 'portrait', margins: { top: 15, right: 15, bottom: 15, left: 15 }, showPageNumbers: false },
    layoutStructure: { gridSnapPx: 8, themePrimary: '#B45309', themeAccent: '#78350F', headerEnabled: true, footerEnabled: true },
    defaultContent: {
      pages: [
        {
          id: 'notice-en-1',
          pageNumber: 1,
          language: 'en',
          label: 'Page 1 · Official Notice',
          backgroundColor: '#FFFFFF',
          elements: makeFormalCorrespondenceElements({
            lang: 'en',
            accent: '#B45309',
            headerTitle: 'Data Analytics Informatics Division',
            subHeader: 'Administrative Notice Board · New Delhi',
            docBadge: 'NOTICE / आवश्यक सूचना',
            refLine: 'Notice Ref.: DAID/NTC/2026/07',
            dateLine: 'Date: 24 March 2026',
            recipientHtml: '<strong>Attention:</strong> All Officers &amp; Technical Personnel',
            subjectHtml: '<strong>Heading:</strong> Scheduled Demonstration &amp; Training Workshop on ViAS Platform',
            bodyHtml: `<p style="margin:0 0 12px 0;">Notice is hereby given that a hands-on demonstration and training session on Visualization and Analytics Services (ViAS) will be conducted for participating State and Ministry Informatics Divisions.</p>
<p style="margin:0;">All nominated officers are requested to confirm participation and submit sample schema requirements prior to the scheduled session.</p>`,
            signoffHtml: 'By Order,<br/><br/><strong>Administrative Officer</strong><br/>Data Analytics Informatics Division',
            footerText: 'Official Notice · Data Analytics Informatics Division · 011-24305708',
          }),
        },
      ],
    },
  },
  {
    id: '11111111-1111-4111-8111-111111111107',
    slug: 'meeting-invitation',
    templateName: 'Meeting Invitation',
    categorySlug: 'notices',
    categoryName: 'Notices & Invitations',
    documentType: 'Meeting Invitation',
    description: 'Structured formal meeting invitation with agenda schedule table, venue/video-conference coordinates, and RSVP block.',
    supportedLanguages: ['en', 'hi', 'bilingual'],
    isBuiltIn: true,
    isDefault: false,
    pageConfiguration: { size: 'A4', orientation: 'portrait', margins: { top: 15, right: 15, bottom: 15, left: 15 }, showPageNumbers: false },
    layoutStructure: { gridSnapPx: 8, themePrimary: '#6E479E', themeAccent: '#0284C7', headerEnabled: true, footerEnabled: true },
    defaultContent: {
      pages: [
        {
          id: 'meet-en-1',
          pageNumber: 1,
          language: 'en',
          label: 'Page 1 · Meeting Invitation',
          backgroundColor: '#FFFFFF',
          elements: makeFormalCorrespondenceElements({
            lang: 'en',
            accent: '#6E479E',
            headerTitle: 'Data Analytics Informatics Division',
            subHeader: 'National Informatics Centre · Conference & Review Secretariat',
            docBadge: 'MEETING INVITATION / बैठक आमंत्रण',
            refLine: 'Invite No.: DAID/MTG/2026/12',
            dateLine: 'Date: 28 March 2026',
            recipientHtml: '<strong>Invited Dignitaries &amp; Nodal Officers:</strong><br/>Ministry Informatics Divisions &amp; State Police Technical Representatives',
            subjectHtml: '<strong>Meeting Title:</strong> Quarterly Review of PRAYAS Multilingual Dashboards &amp; ViAS Deployments',
            bodyHtml: `<p style="margin:0 0 10px 0;">You are cordially invited to attend the Q1 2026 Review &amp; Demonstration Meeting scheduled at <strong>Conference Hall B, NIC Headquarters</strong> (Hybrid VC link available upon confirmation).</p>
<p style="margin:0;">Please find the session agenda outlined below:</p>`,
            tableRows: [
              ['Time', 'Agenda Item', 'Lead Presenter'],
              ['10:30 – 11:00', 'PRAYAS 194 Hindi Dashboard Review', 'PRAYAS Team'],
              ['11:00 – 11:45', 'ViAS GIS Performance & Parichay Auth', 'ViAS Engineering'],
              ['11:45 – 12:15', 'New State & Police Deployments Q&A', 'Division Head'],
            ],
            signoffHtml: 'RSVP: nic-davd@nic.in | 011-24305708<br/><br/><strong>Convener</strong><br/>Data Analytics Informatics Division',
            footerText: 'Meeting Invitation · Data Analytics Informatics Division · New Delhi',
          }),
        },
      ],
    },
  },
  {
    id: '11111111-1111-4111-8111-111111111108',
    slug: 'general-administrative-letter',
    templateName: 'General Administrative Letter',
    categorySlug: 'administrative',
    categoryName: 'Administrative',
    documentType: 'General Administrative Letter',
    description: 'Versatile administrative letter template with clean margins, diary reference, endorsement section, and bilingual compatibility.',
    supportedLanguages: ['en', 'hi', 'bilingual'],
    isBuiltIn: true,
    isDefault: false,
    pageConfiguration: { size: 'A4', orientation: 'portrait', margins: { top: 15, right: 15, bottom: 15, left: 15 }, showPageNumbers: true },
    layoutStructure: { gridSnapPx: 8, themePrimary: '#1E293B', themeAccent: '#475569', headerEnabled: true, footerEnabled: true },
    defaultContent: {
      pages: [
        {
          id: 'admin-en-1',
          pageNumber: 1,
          language: 'en',
          label: 'Page 1 · Administrative Letter',
          backgroundColor: '#FFFFFF',
          elements: makeFormalCorrespondenceElements({
            lang: 'en',
            accent: '#334155',
            headerTitle: 'Administrative & Coordination Division',
            subHeader: 'General Dispatch & Establishment Section',
            docBadge: 'GENERAL ADMINISTRATIVE LETTER',
            refLine: 'Diary No.: ADM/2026/304',
            dateLine: 'Date: 29 March 2026',
            recipientHtml: '<strong>To,</strong><br/>The Head of Establishment / Administrative Officer<br/>Concerned Regional Office',
            subjectHtml: '<strong>Subject:</strong> Forwarding of Quarterly Administrative Compliance &amp; Asset Inventory Record.',
            bodyHtml: `<p style="margin:0 0 12px 0;">Sir / Madam,</p>
<p style="margin:0 0 12px 0;">Please find enclosed the administrative status note regarding divisional correspondence records, template standardization, and approved visual assets for the current quarter.</p>
<p style="margin:0;">This is issued for record verification and necessary administrative action at your end.</p>`,
            signoffHtml: 'Yours faithfully,<br/><br/><strong>Section Officer (Admin)</strong><br/>Administration &amp; Coordination Wing',
            footerText: 'General Administrative Correspondence · Diary Ref. ADM/2026/304',
          }),
        },
      ],
    },
  },
];
