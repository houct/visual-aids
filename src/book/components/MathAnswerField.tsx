import { createElement, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CornerDownLeft, X } from 'lucide-react';
import { MathfieldElement } from 'mathlive';
import { fractionFeedback, matchesAnswer, numericValue } from '../../utils/mathExpression';
import type { NumberCheck } from './InlineMathPad';
import { MathSymbols, TouchKeys } from './MathSymbols';
import './mathAnswer.css';

// The textbook already ships KaTeX fonts. Use the same local fonts inside the editor.
MathfieldElement.fontsDirectory = null;
MathfieldElement.soundsDirectory = null;

type Props = {
  answers: string[];
  onFocus: () => void;
  onSolved: () => void;
  onWrong: (hint?:string) => void;
  fractionHint?:string;
  numberCheck?:NumberCheck;
};

const templates:Record<string,string> = {
  '+':'+', '−':'-', '×':'\\times', '÷':'\\div', '/':'\\frac{#@}{#?}',
  '√':'\\sqrt{#0}', '()':'\\left(#0\\right)',
};

export default function MathAnswerField({answers,onFocus,onSolved,onWrong,fractionHint,numberCheck}:Props) {
  const [touch] = useState(()=>window.matchMedia('(pointer: coarse)').matches);
  const fraction=fractionHint!==undefined;
  const explicitSubmit=fraction || !!numberCheck;
  const [open,setOpen]=useState(false);
  const [symbols,setSymbols]=useState(false);
  const [empty,setEmpty]=useState(true);
  const [wrong,setWrong]=useState(false);
  const field=useRef<MathfieldElement>(null);
  const trigger=useRef<HTMLSpanElement>(null);
  const pad=useRef<HTMLDivElement>(null);
  const preview=useRef(numberCheck?.preview);
  preview.current=numberCheck?.preview;

  useLayoutEffect(()=>{
    const mf=field.current!;
    mf.mathVirtualKeyboardPolicy='manual';
    mf.menuItems=[];
    mf.smartSuperscript=false;
    mf.removeExtraneousParentheses=false;
    const edit=()=>{
      setEmpty(!mf.value);
      setWrong(false);
      preview.current?.(mf.errors.length?null:numericValue(mf.getValue('ascii-math').replace(/-:/g,'/')));
    };
    mf.addEventListener('input',edit);
    return ()=>mf.removeEventListener('input',edit);
  },[]);

  useLayoutEffect(()=>{
    if (!open) return;
    const button=trigger.current!, popup=pad.current!;
    const position=()=>{
      const b=button.getBoundingClientRect();
      const height=popup.offsetHeight;
      const above=b.bottom+height+12>window.innerHeight && b.top>height+12;
      popup.style.left=Math.max(8,Math.min(window.innerWidth-popup.offsetWidth-8,b.left))+'px';
      popup.style.top=(above?b.top-height-6:b.bottom+6)+'px';
    };
    const outside=(e:PointerEvent)=>{
      if (!e.composedPath().includes(button) && !e.composedPath().includes(popup)) setOpen(false);
    };
    const dismiss=()=>setOpen(false);
    // Focusing the denominator near the viewport edge can scroll the page.
    const onScroll=()=>{
      const rect=button.getBoundingClientRect();
      if(explicitSubmit && rect.bottom>0 && rect.top<window.innerHeight) position();
      else dismiss();
    };
    position();
    const observer=new ResizeObserver(position);
    observer.observe(button);
    observer.observe(popup);
    document.addEventListener('pointerdown',outside);
    window.addEventListener('scroll',onScroll,{passive:true});
    window.addEventListener('resize',dismiss);
    return ()=>{
      observer.disconnect();
      document.removeEventListener('pointerdown',outside);
      window.removeEventListener('scroll',onScroll);
      window.removeEventListener('resize',dismiss);
    };
  },[open,explicitSubmit]);

  const activate=()=>{
    onFocus();
    setOpen(true);
  };
  const submit=()=>{
    const mf=field.current!;
    if (!mf.value) return;
    if (mf.value.includes('\\placeholder')) {
      mf.executeCommand('moveToNextPlaceholder');
      return;
    }
    // MathLive writes division as "-:" in ASCIIMath. Keep the numeric grader
    // separate from the editor; no LaTeX or executable input reaches it.
    const raw=mf.getValue('ascii-math');
    const expression=raw.replace(/-:/g,'/');
    const feedback=fractionHint===undefined
      ? numberCheck?.check(mf.errors.length?null:numericValue(expression))
      : fractionFeedback(raw,answers[0],fractionHint);
    setOpen(false);
    if (!mf.errors.length && (feedback===undefined?matchesAnswer(expression,answers):feedback===null)) {
      onSolved();
    } else {
      setWrong(true);
      mf.select();
      onWrong(feedback??undefined);
    }
  };
  const insert=(key:string)=>{
    const mf=field.current!;
    mf.focus();
    let latex=templates[key]??key;
    if (key==='^') {
      if (!mf.selectionIsCollapsed) latex='\\left(#0\\right)^{#?}';
      else {
        const left=mf.getValue(0,mf.position,'ascii-math').trim();
        latex=left && /[0-9)]$/.test(left)?'^{#?}':'#?^{#?}';
      }
    }
    mf.insert(latex,{format:'latex',selectionMode:'placeholder'});
    setEmpty(!mf.value);
    setWrong(false);
    if (touch) {
      setSymbols(false);
      if (!explicitSubmit && /^[0-9]$/.test(key) && /^-?\d*\.?\d+$/.test(mf.value) && matchesAnswer(mf.value,answers)) {
        setOpen(false);
        onSolved();
      }
    }
  };

  return <>
    <span ref={trigger} className="book-answer" data-open={open} data-wrong={wrong} data-fraction={fraction}
      onKeyDownCapture={event=>{
        if (event.nativeEvent.isComposing || event.target!==field.current) return;
        const mf=field.current!;
        if (event.key==='Enter' || event.key==='Escape') {
          event.preventDefault();
          event.stopPropagation();
          if (event.key==='Enter') submit();
          else { setOpen(false); mf.blur(); }
        } else if (event.key==='Tab' && mf.value.includes('\\placeholder')) {
          event.preventDefault();
          event.stopPropagation();
          mf.executeCommand(event.shiftKey?'moveToPreviousPlaceholder':'moveToNextPlaceholder');
        } else if (event.key.length===1 && !event.ctrlKey && !event.metaKey) {
          setOpen(true);
        }
      }}>
      {wrong && <span className="grid place-items-center bg-rose-700 self-stretch w-7 shrink-0"><X size={16}/></span>}
      <span className="relative min-w-0 flex-1">
        {createElement('math-field',{
          ref:field, role:'textbox','aria-label':numberCheck?.label??(fraction?'最簡分數輸入框':'數學列式輸入框'),'aria-invalid':wrong,
          'math-virtual-keyboard-policy':'manual',
          onPointerDownCapture:()=>{field.current?.focus();activate();},
          onFocus:()=>{if(!wrong)activate();}, onClick:activate,
          onBlur:()=>setOpen(false),
        })}
        {empty && <span aria-hidden="true" className="book-answer-prompt">{numberCheck?.label??(fraction?'輸入最簡分數':'輸入答案')}</span>}
      </span>
      {!touch && (open || !empty) && <button type="button" className="book-answer-submit"
        title="確認（Enter）" aria-label="確認" onMouseDown={event=>event.preventDefault()} onClick={submit}>
        <CornerDownLeft size={16} strokeWidth={2.5}/>
      </button>}
    </span>
    {open && createPortal(
      <div ref={pad} className="book-math-keys fixed z-[999] select-none" style={{width:touch?228:148}}
        onPointerDown={event=>event.preventDefault()}>
        {touch ? <TouchKeys insert={insert} symbols={symbols} toggle={()=>setSymbols(!symbols)} submit={submit}
          clear={()=>{field.current!.value='';setWrong(false);setEmpty(true);preview.current?.(null);}}
          backspace={()=>field.current!.executeCommand('deleteBackward')}
          move={()=>{
            const mf=field.current!;
            mf.executeCommand(mf.value.includes('\\placeholder')?'moveToNextPlaceholder':'moveToNextChar');
          }}/> : <MathSymbols insert={insert} touch={false}/>}
      </div>,document.body)}
  </>;
}
