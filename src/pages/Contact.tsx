import { useEffect, useRef, useState, type FormEvent } from 'react'
import { c } from '../content'
import { CopyEmail, Email, Facts, Icon, Intro, LinkedIn, Phone } from '../components/Common'
import { useReady } from '../motion'

const fields = [
  ['name', 'Your name', 'text', 'Enter your name.'],
  ['email', 'Your email', 'email', 'Enter a valid email address.'],
  ['subject', 'Subject', 'text', 'Enter a subject.'],
  ['message', 'Message', 'textarea', 'Write a message.']
] as const
type Field = typeof fields[number][0]
type Errors = Partial<Record<Field, string>>
const offline = 'The message service is offline. You can still use the email link.'
const loadService = () => import('@emailjs/browser')

function ContactForm() {
  const ready = useReady()
  const pending = useRef(false)
  const [busy, setBusy] = useState(false)
  const [errors, setErrors] = useState<Errors>({})
  const [status, setStatus] = useState({ text: '', state: '' })
  useEffect(() => {
    loadService().catch(() => setStatus({ text: offline, state: 'error' }))
  }, [])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending.current) return
    const form = event.currentTarget
    const invalid: Errors = {}
    const values = {} as Record<Field, string>
    let first: HTMLInputElement | HTMLTextAreaElement | undefined
    for (const [name, , , error] of fields) {
      const input = form.elements.namedItem(name) as HTMLInputElement | HTMLTextAreaElement
      values[name] = input.value.trim()
      if (!values[name] || !input.validity.valid) {
        invalid[name] = error
        first ??= input
      }
    }
    setErrors(invalid)
    if (first) {
      setStatus({ text: '', state: '' })
      first.focus()
      return
    }
    pending.current = true
    setBusy(true)
    setStatus({ text: 'Sending…', state: '' })
    const params = { from_name: values.name, from_email: values.email, subject: values.subject, message: values.message }
    try {
      const emailjs = await loadService()
      await emailjs.send("service_dgsnjao", "template_0un4eqx", params, {publicKey:"m8J9Mh0LiRy5UESG4"})
      form.reset()
      setStatus({ text: 'Thanks! Your message was sent.', state: 'success' })
    } catch {
      setStatus({ text: 'Couldn’t send your message. Please try again or use the email link.', state: 'error' })
    } finally {
      pending.current = false
      setBusy(false)
    }
  }

  return <form id="contact-form" method="post" noValidate={ready} onSubmit={submit}>
    {fields.map(([name, label, type]) => {
      const props = {
        name, id: name, required: true, readOnly: busy, 'aria-describedby': name + '-error',
        'aria-invalid': errors[name] ? true : undefined,
        onInput: (event: FormEvent<HTMLInputElement | HTMLTextAreaElement>) => {
          const input = event.currentTarget
          if (errors[name] && input.value.trim() && input.validity.valid) {
            setErrors(prev => ({ ...prev, [name]: undefined }))
          }
          if (!pending.current) setStatus({ text: '', state: '' })
        }
      }
      return <div key={name} className="field">
        <label htmlFor={name}>{label}</label>
        {type === 'textarea' ? <textarea {...props} rows={6}/> :
          <input type={type} {...props} autoComplete={name === 'subject' ? undefined : name}/>}
        <small id={name + '-error'}>{errors[name]}</small>
      </div>
    })}
    <button className="btn primary" type="submit" disabled={!ready || busy}><Icon name="mail"/>Send message</button>
    <p id="status" role="status" className={status.state}>{status.text}</p>
    <noscript>To get in touch, email <Email/>.</noscript>
  </form>
}

export function Contact({ embedded = false }: { embedded?: boolean }) {
  return <section className="wrap section" id="contact">
    <Intro embedded={embedded} title="Let’s talk" description="Have a project in mind? Tell me what you’d like to build."/>
    <div className="contact-grid">
      <div>
        <Facts rows={[['Email', <Email/>], ['Phone', <Phone/>], ['Address', c.address + ', ' + c.city]]}/>
        <div className="actions"><LinkedIn/><CopyEmail/></div>
        <iframe title="Map of Karathur, Kerala" src={c.map} width="480" height="280"
          loading="lazy" allowFullScreen referrerPolicy="no-referrer-when-downgrade"/>
      </div>
      <ContactForm/>
    </div>
  </section>
}
