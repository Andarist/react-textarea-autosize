/**
 * @jest-environment jsdom
 */
import '@testing-library/jest-dom/extend-expect';
import * as React from 'react';
import { fireEvent, render } from '@testing-library/react';
import TextareaAutosize from '../index';

describe('<TextareaAutosize />', () => {
  beforeAll(() => {
    // Unfortunately, JSDom does not implement document.fonts yet
    // so we're mocking it
    Object.defineProperty(document, 'fonts', {
      value: { addEventListener() {}, removeEventListener() {} },
    });
  });
  it('renders ok', () => {
    const { asFragment } = render(<TextareaAutosize />);

    expect(asFragment()).toMatchSnapshot();
  });

  it('resizes when an associated form in a shadow root resets', async () => {
    const host = document.body.appendChild(document.createElement('div'));
    const shadow = host.attachShadow({ mode: 'open' });
    const container = shadow.appendChild(document.createElement('div'));
    // JSDOM does not lay out the hidden textarea used for measurement.
    const height = jest
      .spyOn(HTMLTextAreaElement.prototype, 'scrollHeight', 'get')
      .mockImplementation(function () {
        return this.value.split('\n').length * 20;
      });

    try {
      render(
        <>
          <form id="owner" />
          <TextareaAutosize
            form="owner"
            defaultValue="x"
            style={{ boxSizing: 'content-box', padding: 0, border: 0 }}
          />
        </>,
        { container },
      );
      const textarea = container.querySelector('textarea');
      fireEvent.change(textarea, { target: { value: 'a\nb\nc\nd' } });
      expect(textarea.style.height).toBe('80px');

      textarea.form.reset();
      await new Promise(requestAnimationFrame);
      expect(textarea.value).toBe('x');
      expect(textarea.style.height).toBe('20px');
    } finally {
      height.mockRestore();
      host.remove();
    }
  });

  it('renders with initial height passed in style prop', () => {
    const props = {
      style: {
        height: 55,
      },
    };
    const { asFragment } = render(<TextareaAutosize {...props} />);

    expect(asFragment()).toMatchSnapshot();
  });
});
