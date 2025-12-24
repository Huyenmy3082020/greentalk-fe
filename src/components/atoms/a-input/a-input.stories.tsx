import { AInput } from './a-input';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta: Meta<typeof AInput> = {
  title: 'Atoms/AInput',
  component: AInput,
  parameters: {
    layout: 'centered',
  },
  argTypes: {
    variant: {
      control: 'radio',
      options: ['md', 'sm', 'lg'],
    },
    disabled: {
      control: 'boolean',
    },
  },
  args: {
    placeholder: 'Nhập nội dung...',
    variant: 'md',
    disabled: false,
  },
  tags: ['autodocs'],
};

export default meta;

type Story = StoryObj<typeof AInput>;

export const Default: Story = {};

export const Small: Story = {
  args: {
    variant: 'sm',
    placeholder: 'Small input',
  },
};

export const Large: Story = {
  args: {
    variant: 'lg',
    placeholder: 'Large input',
  },
};

export const Error: Story = {
  args: {
    'aria-invalid': true,
    placeholder: 'Input lỗi',
  },
};

export const Disabled: Story = {
  args: {
    disabled: true,
    placeholder: 'Disabled input',
  },
};

export const WithValue: Story = {
  args: {
    value: 'Hello shadcn',
    readOnly: true,
  },
};
