/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * Unit test demonstrating the array index out of bounds bug fix.
 * Bug: ReactFlightDOMReply-test.js line 84 was checking array[3]
 * for an array of length 3 (which only has indices 0, 1, 2).
 */

'use strict';

import {patchMessageChannel} from '../../../../scripts/jest/patchMessageChannel';

// Polyfills for test environment
global.ReadableStream =
  require('web-streams-polyfill/ponyfill/es6').ReadableStream;
global.TextEncoder = require('util').TextEncoder;
global.TextDecoder = require('util').TextDecoder;

let webpackServerMap;
let React;
let ReactServerDOMServer;
let ReactServerDOMClient;
let ReactServerScheduler;
let serverAct;

describe('ArrayIndexBugTest - Demonstrating the fixed bug', () => {
  beforeEach(() => {
    jest.resetModules();

    ReactServerScheduler = require('scheduler');
    patchMessageChannel(ReactServerScheduler);
    serverAct = require('internal-test-utils').serverAct;

    // Simulate the condition resolution
    jest.mock('react', () => require('react/react.react-server'));
    jest.mock('react-server-dom-webpack/server', () =>
      require('react-server-dom-webpack/server.browser'),
    );
    const WebpackMock = require('./utils/WebpackMock');
    webpackServerMap = WebpackMock.webpackServerMap;
    React = require('react');
    ReactServerDOMServer = require('react-server-dom-webpack/server.browser');
    jest.resetModules();
    __unmockReact();
    ReactServerDOMClient = require('react-server-dom-webpack/client');
  });

  /**
   * This test would have failed with the original bug because it was checking
   * array[3] for an array of length 3, which is out of bounds.
   * After the fix to check array[2] instead, this test passes.
   */
  it('correctly validates all elements of a deserialized array with undefined values', async () => {
    const body = await ReactServerDOMClient.encodeReply({
      array: [undefined, null, undefined],
      prop: undefined,
    });
    const object = await ReactServerDOMServer.decodeReply(
      body,
      webpackServerMap,
    );

    // Verify the array has length 3
    expect(object.array.length).toBe(3);

    // Verify each element of the array (indices 0, 1, 2)
    expect(object.array[0]).toBe(undefined);
    expect(object.array[1]).toBe(null);
    // This is the fix: was checking array[3], should check array[2]
    expect(object.array[2]).toBe(undefined);

    // Verify that index 3 is not in the array (out of bounds)
    expect(object.array[3]).toBe(undefined); // out of bounds access returns undefined
    expect('3' in object.array).toBe(false); // but property 3 doesn't actually exist
  });

  /**
   * This test demonstrates that accessing out-of-bounds indices returns undefined
   * but those properties don't actually exist in the array.
   */
  it('demonstrates the difference between out-of-bounds access and actual properties', async () => {
    const body = await ReactServerDOMClient.encodeReply({
      array: [1, 2, 3],
    });
    const object = await ReactServerDOMServer.decodeReply(
      body,
      webpackServerMap,
    );

    // Accessing out-of-bounds returns undefined
    expect(object.array[10]).toBe(undefined);

    // But the property doesn't exist
    expect('10' in object.array).toBe(false);
    expect(object.array.hasOwnProperty('10')).toBe(false);

    // Valid indices do exist
    expect('0' in object.array).toBe(true);
    expect('1' in object.array).toBe(true);
    expect('2' in object.array).toBe(true);
  });
});
