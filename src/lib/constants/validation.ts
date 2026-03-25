/**
 * Prohibited characters regex for username validation
 * Characters: [<>&"'\\~/\[\]:;|=,+*?￣～∥￠￡￢－＼①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳ⅠⅡⅢⅣⅤⅥⅦⅧⅨⅩ㍉㌔㌢㍍㌘㌧㌃㌶㍑㍗㌍㌦㌣㌫㍊㌻㎜㎝㎞㎎㎏㏄㎡㍻〝〟№㏍℡㊤㊥㊦㊧㊨㈱㈲㈹㍾㍽㍼≒≡∫∮∑√⊥∠∟⊿∵∩∪]
 */
export const PROHIBITED_CHARS_REGEX =
  /[<>&"'\\~/[\]:;|=,+*?￣～∥￠￡￢－＼①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳ⅠⅡⅢⅣⅤⅥⅦⅧⅨⅩ㍉㌔㌢㍍㌘㌧㌃㌶㍑㍗㌍㌦㌣㌫㍊㌻㎜㎝㎞㎎㎏㏄㎡㍻〝〟№㏍℡㊤㊥㊦㊧㊨㈱㈲㈹㍾㍽㍼≒≡∫∮∑√⊥∠∟⊿∵∩∪]/;

export const POSITIVE_INTEGER = /^(?:[1-9]\d{0,2})$/;

export const NUMERIC_PATTERN = /^-?\d{1,6}(\.\d{1,4})?$/;

export const EMPTY_DATA = "ー";

export const EMPTY_SERIES = "N/A";

export const EMPTY_NON_BREAKING_SPACE = "\u00A0";
