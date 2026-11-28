import * as React from "react";
import {
  Body,
  Column,
  Head,
  Heading,
  Html,
  Preview,
  Row,
  Section,
  Tailwind,
  Text,
} from "@react-email/components";
import { EmailHeader } from "../components/email_header";
import { EmailFooter } from "../components/email_footer";
import { COMPANY } from "../../../lib/company";
import type { CustomerMessageEmailData } from "../types";

const EMAIL_TYPE_TITLES: Record<CustomerMessageEmailData["emailType"], string> =
  {
    confirmation: "Reservation Confirmation",
    modification: "Reservation Modification",
    cancellation: "Reservation Cancellation",
    reminder: "Reservation Reminder",
  };

interface CustomerMessageEmailProps {
  data: CustomerMessageEmailData;
}

export const CustomerMessageEmail: React.FC<CustomerMessageEmailProps> = ({
  data,
}) => {
  const { emailType, subject, message, summary } = data;
  const summaryRows: [string, string][] = [
    ["Reservation:", `#${summary.reference}`],
    ["Vehicle:", summary.vehicle],
    ["Dates:", summary.dates],
    ["Pickup:", summary.pickup],
    ["Return:", summary.return],
    ["Total Price:", `€${summary.totalPrice.toFixed(2)}`],
  ];

  return (
    <Html lang="en" dir="ltr">
      <Tailwind>
        <Head />
        <Preview>{subject}</Preview>
        <Body className="bg-white font-sans p-0 m-0">
          <EmailHeader title={EMAIL_TYPE_TITLES[emailType]} />

          <Section className="px-[16px] py-[12px]">
            <Text className="text-[16px] text-gray-800 m-0">
              {message.split("\n").map((line, index) => (
                <React.Fragment key={index}>
                  {index > 0 && <br />}
                  {line}
                </React.Fragment>
              ))}
            </Text>
          </Section>

          <Section className="px-[16px] py-[12px] bg-gray-50 rounded-[6px]">
            <Heading className="text-[18px] font-bold text-gray-800 mt-0 mb-[12px]">
              Reservation Summary
            </Heading>
            {summaryRows.map(([label, value]) => (
              <Row key={label} className="mb-[8px]">
                <Column className="w-[120px]">
                  <Text className="text-[14px] font-semibold text-gray-600 m-0">
                    {label}
                  </Text>
                </Column>
                <Column>
                  <Text className="text-[14px] text-gray-800 m-0">{value}</Text>
                </Column>
              </Row>
            ))}
          </Section>

          <EmailFooter
            customMessage={`Thank you for choosing Rent'n Go! Questions? Reply to this email or contact us at ${COMPANY.email}.`}
          />
        </Body>
      </Tailwind>
    </Html>
  );
};

export default CustomerMessageEmail;
