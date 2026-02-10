/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @emails react-core
 */

'use strict';

describe('ReactChildren special character escaping', () => {
  let React;

  beforeEach(() => {
    jest.resetModules();
    React = require('react');
  });

  it('should properly escape special characters in mapped child keys', () => {
    const originalChild = <div key="original" />;
    const instance = <div>{originalChild}</div>;

    // Map the child to a new element with a key containing special chars
    const mappedChildren = React.Children.map(
      instance.props.children,
      (child) => <span key="test:value" />,
    );

    // The key should be properly escaped
    expect(mappedChildren[0]).toBeDefined();
    const key = mappedChildren[0].key;
    
    // The key should contain the escaped version of "test:value"
    // ':' should be escaped as '=2' by the escape function
    expect(key).toContain('=2');
  });

  it('should properly escape equals signs in mapped child keys', () => {
    const originalChild = <div key="original" />;
    const instance = <div>{originalChild}</div>;

    // Map the child to a new element with a key containing equals sign
    const mappedChildren = React.Children.map(
      instance.props.children,
      (child) => <span key="test=value" />,
    );

    expect(mappedChildren[0]).toBeDefined();
    const key = mappedChildren[0].key;
    
    // The key should contain the escaped version of "test=value"
    // '=' should be escaped as '=0'
    expect(key).toContain('=0');
  });

  it('should preserve correct key structure with special chars in mapped child keys', () => {
    const child1 = <div key="child1" />;
    const child2 = <div key="child2" />;
    const instance = (
      <div>
        {child1}
        {child2}
      </div>
    );

    // Map children to new elements with keys containing special characters
    const mappedChildren = React.Children.map(instance.props.children, (child) => {
      if (child.key === '.$child1') {
        return <span key="mapped:1" />;
      }
      return <span key="mapped:2" />;
    });

    expect(mappedChildren.length).toBe(2);
    
    // Both keys should be properly escaped
    const key1 = mappedChildren[0].key;
    const key2 = mappedChildren[1].key;
    
    // Both should contain the escape sequence for ':'
    expect(key1).toContain('=2');
    expect(key2).toContain('=2');
    
    // Keys should be different
    expect(key1).not.toBe(key2);
  });
});
