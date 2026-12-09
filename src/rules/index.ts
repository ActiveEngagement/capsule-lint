import bodyNoDuplicates from './body-no-duplicates';
import conditionalComments from './conditional-comments';
import doctypeNoDuplicates from './doctype-no-duplicates';
import freemarkerTags from './freemarker-tags';
import headBodyDescendentsHtml from './head-body-descendents-html';
import headNoDuplicateTags from './head-no-duplicate-tags';
import headNoDuplicates from './head-no-duplicates';
import headValidContentModel from './head-valid-children';
import htmlNoDuplicates from './html-no-duplicates';
import htmlRootNode from './html-root-node';
import htmlValidChildren from './html-valid-children';
import htmlValidChildrenOrder from './html-valid-children-order';
import imgSrcRequired from './img-src-required';
import invalidAttributeChar from './invalid-attribute-char';
import nestedParagraphs from './nested-paragraphs';
import noBrRuns from './no-br-runs';
import noClosingVoidTags from './no-closing-void-tags';
import noEmptyStyle from './no-empty-style';
import noEntiesInAttributes from './no-entities-in-attributes';
import singleDocument from './single-document';
import specialCharEscape from './special-char-escape';
import tagPair from './tag-pair';
import validPathFormat from './valid-path-format';
import validStyleAttrs from './valid-style-attrs';
import validStyleBlocks from './valid-style-blocks';

export default {
    'body-no-duplicates': bodyNoDuplicates,
    'conditional-comments': conditionalComments,
    'doctype-no-duplicates': doctypeNoDuplicates,
    'freemarker-tags': freemarkerTags,
    'head-body-descendents-html': headBodyDescendentsHtml,
    'head-no-duplicate-tags': headNoDuplicateTags,
    'head-no-duplicates': headNoDuplicates,
    'head-valid-children': headValidContentModel,
    'html-valid-children-order': htmlValidChildrenOrder,
    'html-no-duplicates': htmlNoDuplicates,
    'html-root-node': htmlRootNode,
    'html-valid-children': htmlValidChildren,
    'img-src-required': imgSrcRequired,
    'invalid-attribute-char': invalidAttributeChar,
    'nested-paragraphs': nestedParagraphs,
    'no-br-runs': noBrRuns,
    'no-closing-void-tags': noClosingVoidTags,
    'no-empty-style': noEmptyStyle,
    'no-entities-in-attributes': noEntiesInAttributes,
    'single-document': singleDocument,
    'special-char-escape': specialCharEscape,
    'tag-pair': tagPair,
    'valid-path-format': validPathFormat,
    'valid-style-attrs': validStyleAttrs,
    'valid-style-blocks': validStyleBlocks,
};