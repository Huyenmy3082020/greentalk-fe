import { H1, H2, H3, H4, Text } from "./a-typography";

import type { Meta, StoryObj } from "@storybook/react-vite";

const meta: Meta<typeof H1> = {
  title: "Atoms/ATypography",
  component: H1,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
};

export default meta;

type Story = StoryObj<typeof H1>;

export const Heading1: Story = {
  render: (args) => <H1 {...args} />,
  args: {
    children: "Page title / H1",
  },
};

export const Heading2: Story = {
  render: () => <H2>Section title / H2</H2>,
};

export const Heading3: Story = {
  render: () => <H3>Subsection title / H3</H3>,
};

export const Heading4: Story = {
  render: () => <H4>Minor section title / H4</H4>,
};

export const BodyText: Story = {
  render: () => (
    <Text>
      This is body text demonstrating the default paragraph styling used across the application.
    </Text>
  ),
};
