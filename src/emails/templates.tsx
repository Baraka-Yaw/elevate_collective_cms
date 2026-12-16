import { Details, EmailButton, EmailLayout, Heading, Paragraph } from './EmailLayout'

/*
 * Transactional email templates (spec s8, s11). Wording is a draft in the brand
 * voice for the brand team to review: warm, peer-to-peer, no hype.
 */

export type EmailTemplate = { subject: string; element: React.ReactElement }

type Applicant = { firstName: string }

export function applicationReceived({ firstName, cadence, days }: Applicant & { cadence: string; days: number }): EmailTemplate {
  return {
    subject: 'We’ve received your application',
    element: (
      <EmailLayout preview="Thank you for applying to Elevate Collective.">
        <Heading>Thank you, {firstName}.</Heading>
        <Paragraph>We’ve received your application to join Elevate Collective.</Paragraph>
        <Paragraph>
          We review applications {cadence}, and you’ll hear from us within {days} days. There’s nothing more you need to
          do for now.
        </Paragraph>
      </EmailLayout>
    ),
  }
}

export function newApplicationForTeam({
  name,
  email,
  city,
  occupation,
  industry,
  heardFrom,
  adminUrl,
}: {
  name: string
  email: string
  city: string
  occupation: string
  industry: string
  heardFrom: string
  adminUrl: string
}): EmailTemplate {
  return {
    subject: `New application: ${name}`,
    element: (
      <EmailLayout preview={`${name} has applied to join.`}>
        <Heading>New application</Heading>
        <Details
          rows={[
            ['Name', name],
            ['Email', email],
            ['City', city],
            ['Occupation', occupation],
            ['Industry', industry],
            ['Heard about us', heardFrom],
          ]}
        />
        <EmailButton href={adminUrl}>Review in the CMS</EmailButton>
      </EmailLayout>
    ),
  }
}

/** The only place the WhatsApp invite link is ever sent (spec s8, s16 rule 7). */
export function applicationAccepted({ firstName, whatsappUrl }: Applicant & { whatsappUrl: string | null }): EmailTemplate {
  return {
    subject: 'Welcome to Elevate Collective',
    element: (
      <EmailLayout preview="Your application has been accepted.">
        <Heading>Welcome to the collective, {firstName}.</Heading>
        <Paragraph>We’re glad you’re here. Your application has been accepted.</Paragraph>
        {whatsappUrl ? (
          <>
            <Paragraph>
              The Living Room is our members’ WhatsApp community, where conversation, prompts and opportunities are
              shared every day. Join it here:
            </Paragraph>
            <EmailButton href={whatsappUrl}>Join the Living Room</EmailButton>
            <Paragraph>Please keep this link to yourself: it’s for members only.</Paragraph>
          </>
        ) : (
          <Paragraph>We’ll send your invitation to the Living Room, our members’ WhatsApp community, shortly.</Paragraph>
        )}
        <Paragraph>Your first event invitation will follow soon.</Paragraph>
      </EmailLayout>
    ),
  }
}

export function applicationWaitlisted({ firstName }: Applicant): EmailTemplate {
  return {
    subject: 'Your application to Elevate Collective',
    element: (
      <EmailLayout preview="An update on your application.">
        <Heading>Thank you, {firstName}.</Heading>
        <Paragraph>
          We enjoyed reading your application. The collective is full for now, so we’ve added you to our waitlist.
        </Paragraph>
        <Paragraph>We’ll be in touch when spaces open.</Paragraph>
      </EmailLayout>
    ),
  }
}

export function applicationDeclined({ firstName, instagramUrl }: Applicant & { instagramUrl: string | null }): EmailTemplate {
  return {
    subject: 'Your application to Elevate Collective',
    element: (
      <EmailLayout preview="An update on your application.">
        <Heading>Thank you, {firstName}.</Heading>
        <Paragraph>
          Thank you for applying to Elevate Collective and for the time you gave to it. We aren’t able to offer you a
          place at this time.
        </Paragraph>
        {instagramUrl && (
          <>
            <Paragraph>We’d still love to stay connected. Follow the community on Instagram for stories and events:</Paragraph>
            <EmailButton href={instagramUrl}>Follow on Instagram</EmailButton>
          </>
        )}
      </EmailLayout>
    ),
  }
}

export function eventInterestConfirmation({
  name,
  eventTitle,
  when,
  eventUrl,
}: {
  name: string
  eventTitle: string
  when: string
  eventUrl: string
}): EmailTemplate {
  return {
    subject: `Your interest in ${eventTitle}`,
    element: (
      <EmailLayout preview={`We’ve noted your interest in ${eventTitle}.`}>
        <Heading>Thank you, {name}.</Heading>
        <Paragraph>
          We’ve noted your interest in {eventTitle}, {when}. We’ll be in touch with details.
        </Paragraph>
        <EmailButton href={eventUrl}>View the event</EmailButton>
      </EmailLayout>
    ),
  }
}

export function contactReceivedForTeam({
  name,
  email,
  enquiryType,
  message,
  adminUrl,
}: {
  name: string
  email: string
  enquiryType: string
  message: string
  adminUrl: string
}): EmailTemplate {
  return {
    subject: `Contact: ${enquiryType} from ${name}`,
    element: (
      <EmailLayout preview={`${name} sent a message through the website.`}>
        <Heading>New message</Heading>
        <Details
          rows={[
            ['Name', name],
            ['Email', email],
            ['About', enquiryType],
          ]}
        />
        <Paragraph>{message}</Paragraph>
        <EmailButton href={adminUrl}>Open in the CMS</EmailButton>
      </EmailLayout>
    ),
  }
}
