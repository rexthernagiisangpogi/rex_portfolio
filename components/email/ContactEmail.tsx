import { Body, Container, Head, Html, Preview, Section, Text } from "@react-email/components";

type ContactEmailProps = { name: string; email: string; message: string; topic?: string };

/** The email you receive when someone sends the contact form. */
export function ContactEmail({ name, email, message, topic }: ContactEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>{`${name}: ${message.slice(0, 80)}`}</Preview>
      <Body
        style={{
          backgroundColor: "#ffffff",
          fontFamily: "Arial, Helvetica, sans-serif",
          color: "#111111",
        }}
      >
        <Container style={{ maxWidth: 560, padding: "32px 24px" }}>
          <Text style={{ fontSize: 13, color: "#5b5f55", margin: 0 }}>
            New message from your portfolio{topic ? ` · ${topic}` : ""}
          </Text>
          <Text style={{ fontSize: 22, margin: "8px 0 24px" }}>
            {name} ({email})
          </Text>
          <Section style={{ borderLeft: "6px solid #d8f15a", paddingLeft: 16 }}>
            <Text style={{ fontSize: 16, lineHeight: "26px", whiteSpace: "pre-wrap", margin: 0 }}>
              {message}
            </Text>
          </Section>
          <Text style={{ fontSize: 13, color: "#5b5f55", marginTop: 32 }}>
            Reply to this email to answer {name} directly.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}
