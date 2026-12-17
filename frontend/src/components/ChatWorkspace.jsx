import { useEffect, useRef } from 'react'
import { Bot, Check, Copy, FileText, LoaderCircle, MessageSquare, Paperclip, Send, Sparkles, Zap } from 'lucide-react'

const templates = [
  { icon: '▤', title: 'Summarize key points', desc: 'Summarize the key points and executive highlights of this document.', prompt: 'Summarize the key points and executive highlights.' },
  { icon: '✳', title: 'Interview / Q&A insights', desc: 'What are the most critical questions and answers covered in this text?', prompt: 'What are the most critical questions and answers covered in this document?' },
  { icon: '☑', title: 'Action items & deadlines', desc: 'List all actionable takeaways, deadlines, and responsibilities mentioned.', prompt: 'List all actionable takeaways, deadlines, and responsibilities.' },
  { icon: '⌕', title: 'Technical concepts', desc: 'Explain the main technical concepts and architecture described in this document.', prompt: 'Explain the main technical concepts and architecture.' },
]

export default function ChatWorkspace({ activeDoc, messages, prompt, busy, streaming, onStreamingChange, onPromptChange, onSend, onUpload, onSource }) {
  const bottomRef = useRef(null)
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  return <main className="main">
    <div className="context-bar">
      <div><span className="green-dot"/> Context: <strong>{activeDoc?.name ?? 'All Uploaded Documents'}</strong></div>
      <div className="context-tools">
        <div className="response-mode" role="group" aria-label="Response mode">
          <button className={streaming ? 'active' : ''} aria-pressed={streaming} onClick={() => onStreamingChange(true)}><Zap size={13}/> Stream</button>
          <button className={!streaming ? 'active' : ''} aria-pressed={!streaming} onClick={() => onStreamingChange(false)}><MessageSquare size={13}/> Standard</button>
        </div>
        <span className="grounded"><Zap size={14}/> Grounded RAG</span>
        <span className="status-note"><span className="green-dot"/> API connected</span>
      </div>
    </div>
    <section className="chat-area">
      {messages.length === 0 ? <div className="welcome">
        <div className="hero-icon"><Sparkles size={30}/></div>
        <span className="eyebrow">YOUR DOCUMENTS, IN CONTEXT</span>
        <h1>What would you like to know?</h1>
        <p>Ask questions across your documents and get grounded answers with source citations.</p>
        <div className="template-grid">{templates.map(template => <button className="template-card" key={template.title} onClick={() => onSend(template.prompt)}><span className="template-icon">{template.icon}</span><span><b>{template.title}</b><small>{template.desc}</small></span><span className="template-arrow">↗</span></button>)}</div>
        <div className="welcome-foot"><span><Check size={14}/> Answers grounded in your files</span><span>Choose a prompt or ask anything <span className="arrow-down">↓</span></span></div>
      </div> : <div className="messages">
        {messages.map((message, index) => <div key={index} className={`message ${message.role}`}>
          <div className="message-avatar">{message.role === 'assistant' ? <Bot size={17}/> : 'A'}</div>
          <div className="message-body">
            <div className="message-role">{message.role === 'assistant' ? 'DocMind assistant' : 'You'} <span>• just now</span></div>
            <div className="bubble">{message.content}{message.sources?.length ? <div className="sources"><b>Sources</b>{message.sources.map((source, sourceIndex) => <button key={sourceIndex} onClick={() => onSource(source.name)}><FileText size={13}/>{source.name}{source.page ? ` · p. ${source.page}` : ''}</button>)}</div> : null}</div>
            {message.role === 'assistant' && message.content && <button className="copy" onClick={() => navigator.clipboard?.writeText(message.content)}><Copy size={13}/> Copy</button>}
          </div>
        </div>)}
        {busy && <div className="thinking"><span/><span/><span/> {streaming ? 'Streaming answer…' : 'Thinking through your documents…'}</div>}
        <div ref={bottomRef}/>
      </div>}
    </section>
    <footer className="composer-wrap">
      <form className="composer" onSubmit={event => { event.preventDefault(); onSend() }}>
        <button type="button" className="attach" title="Upload documents" onClick={onUpload}><Paperclip size={19}/></button>
        <textarea rows={1} placeholder={`Ask a question ${activeDoc ? 'about this document' : 'across all documents'}...`} value={prompt} onChange={event => onPromptChange(event.target.value)} onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); onSend() } }}/>
        <button type="submit" className="send-button" disabled={!prompt.trim() || busy}>{busy ? <LoaderCircle size={18} className="spin"/> : <Send size={18}/>}</button>
      </form>
      <div className="composer-hint"><span>Press <kbd>Enter</kbd> to send <i>·</i> <kbd>Shift + Enter</kbd> for a new line</span><span><Zap size={13}/> Grounded RAG</span></div>
    </footer>
  </main>
}
