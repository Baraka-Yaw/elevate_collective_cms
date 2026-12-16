'use client'

import { useState, type FormEvent } from 'react'

import { Checkbox, RadioGroup, Select, TextArea, TextField } from '@/components/forms/fields'
import { MultiStepForm } from '@/components/forms/MultiStepForm'
import { useToast } from '@/components/forms/Toast'
import { Button } from '@/components/ui/Button'

/** Interactive demo of the form controls and the multi-step shell. Not the real Apply form (step h). */
export function FormsDemo() {
  const toast = useToast()
  const [step, setStep] = useState(0)
  const [showErrors, setShowErrors] = useState(false)

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (step < 2) setStep(step + 1)
    else toast('[SAMPLE] Demo submitted. Nothing was saved.')
  }

  return (
    <div className="grid gap-48 lg:grid-cols-2">
      <div className="flex flex-col gap-24">
        <TextField label="First name" name="demo-first" autoComplete="off" surface="glass" />
        <TextField
          label="Email"
          name="demo-email"
          type="email"
          surface="glass"
          hint="We only use this to reply to you."
          error={showErrors ? 'Enter an email address, like name@example.com.' : undefined}
        />
        <Select
          label="Industry"
          name="demo-industry"
          surface="glass"
          options={[
            { label: 'Technology', value: 'technology' },
            { label: 'Creative & media', value: 'creative' },
          ]}
        />
        <TextArea label="What can you contribute?" name="demo-contribute" surface="glass" maxLength={600} showCount />
        <RadioGroup
          label="Are you already a member?"
          name="demo-member"
          options={[
            { label: 'Yes', value: 'yes' },
            { label: 'No', value: 'no' },
          ]}
        />
        <Checkbox
          label="I agree to the Code of Conduct"
          name="demo-coc"
          error={showErrors ? 'Please agree to continue.' : undefined}
        />
        <div className="flex flex-wrap gap-16">
          <Button variant="secondary" tone="light" onClick={() => setShowErrors((s) => !s)}>
            Toggle errors
          </Button>
          <Button variant="secondary" tone="light" onClick={() => toast('[SAMPLE] Something went wrong. Your answers are saved — please try again.', 'error')}>
            Show error toast
          </Button>
        </div>
      </div>

      <form noValidate onSubmit={onSubmit}>
        <MultiStepForm
          current={step}
          onBack={() => setStep(step - 1)}
          steps={[
            { title: 'About you', content: <TextField label="City" name="demo-city" surface="glass" /> },
            {
              title: 'Your world',
              content: (
                <>
                  <TextField label="Occupation / role" name="demo-role" surface="glass" />
                  <TextField label="Organisation or business" name="demo-org" surface="glass" optional />
                </>
              ),
            },
            {
              title: 'Why Elevate',
              content: <TextArea label="What do you hope to gain?" name="demo-gain" surface="glass" maxLength={600} showCount />,
            },
          ]}
        />
      </form>
    </div>
  )
}
