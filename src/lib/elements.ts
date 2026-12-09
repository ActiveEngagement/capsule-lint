/** Void elements: they never take a closing tag. */
export const VOID_ELEMENTS = new Set(
    'area,base,basefont,br,col,command,embed,frame,hr,img,input,isindex,keygen,link,meta,param,source,track,wbr'.split(',')
);

/**
 * HTML's own elements. A start tag outside this list without a namespace
 * prefix (an ESP placeholder like `<custom name="…" type="tracking">`) is an
 * empty marker that should be self-closed.
 */
export const HTML_ELEMENTS = new Set((
    'a,abbr,acronym,address,applet,area,article,aside,audio,b,base,basefont,bdi,bdo,big,blink,blockquote,body,br,button,'
    + 'canvas,caption,center,cite,code,col,colgroup,data,datalist,dd,del,details,dfn,dialog,dir,div,dl,dt,em,embed,'
    + 'fieldset,figcaption,figure,font,footer,form,frame,frameset,h1,h2,h3,h4,h5,h6,head,header,hgroup,hr,html,i,iframe,'
    + 'img,input,ins,kbd,label,legend,li,link,main,map,mark,marquee,menu,meta,meter,nav,nobr,noframes,noscript,object,'
    + 'ol,optgroup,option,output,p,param,picture,pre,progress,q,rp,rt,ruby,s,samp,script,search,section,select,slot,'
    + 'small,source,span,strike,strong,style,sub,summary,sup,svg,table,tbody,td,template,textarea,tfoot,th,thead,time,'
    + 'title,tr,track,tt,u,ul,var,video,wbr,xml'
).split(','));

/** Whether an unclosed `<name>` is a custom marker that should self-close. */
export const isCustomMarker = (name: string) => !HTML_ELEMENTS.has(name) && !name.includes(':') && !name.includes('-');
