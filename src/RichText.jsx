import React from 'react';
import { richTextParts } from './richText.js';

export default function RichText({text=''}){
  return <span className="formatted-text">{richTextParts(text).map((part,index)=><span key={index} style={part.style}>{part.text}</span>)}</span>;
}
