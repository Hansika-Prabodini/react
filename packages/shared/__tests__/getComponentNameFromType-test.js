/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @emails react-core
 */

'use strict';

describe('getComponentNameFromType', () => {
  let getComponentNameFromType;
  let REACT_VIEW_TRANSITION_TYPE;
  let REACT_TRACING_MARKER_TYPE;

  beforeEach(() => {
    jest.resetModules();
  });

  // @gate enableViewTransition
  it('should return "ViewTransition" when enableViewTransition is true', () => {
    getComponentNameFromType = require('../getComponentNameFromType').default;
    const ReactSymbols = require('../ReactSymbols');
    REACT_VIEW_TRANSITION_TYPE = ReactSymbols.REACT_VIEW_TRANSITION_TYPE;

    const result = getComponentNameFromType(REACT_VIEW_TRANSITION_TYPE);
    expect(result).toBe('ViewTransition');
  });

  // @gate !enableViewTransition && enableTransitionTracing
  it('should return null for ViewTransition when enableViewTransition is false even if enableTransitionTracing is true', () => {
    getComponentNameFromType = require('../getComponentNameFromType').default;
    const ReactSymbols = require('../ReactSymbols');
    REACT_VIEW_TRANSITION_TYPE = ReactSymbols.REACT_VIEW_TRANSITION_TYPE;

    // This should return null, not 'TracingMarker'
    // This test will fail before the bug fix
    const result = getComponentNameFromType(REACT_VIEW_TRANSITION_TYPE);
    expect(result).toBe(null);
  });

  // @gate enableTransitionTracing
  it('should return "TracingMarker" for TracingMarker when enableTransitionTracing is true', () => {
    getComponentNameFromType = require('../getComponentNameFromType').default;
    const ReactSymbols = require('../ReactSymbols');
    REACT_TRACING_MARKER_TYPE = ReactSymbols.REACT_TRACING_MARKER_TYPE;

    const result = getComponentNameFromType(REACT_TRACING_MARKER_TYPE);
    expect(result).toBe('TracingMarker');
  });

  // @gate !enableTransitionTracing
  it('should return null for TracingMarker when enableTransitionTracing is false', () => {
    getComponentNameFromType = require('../getComponentNameFromType').default;
    const ReactSymbols = require('../ReactSymbols');
    REACT_TRACING_MARKER_TYPE = ReactSymbols.REACT_TRACING_MARKER_TYPE;

    const result = getComponentNameFromType(REACT_TRACING_MARKER_TYPE);
    expect(result).toBe(null);
  });
});
