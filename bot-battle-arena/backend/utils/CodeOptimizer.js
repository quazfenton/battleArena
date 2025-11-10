// backend/utils/CodeOptimizer.js

class CodeOptimizer {
  // Count characters in code (with various options)
  static countCharacters(code, options = {}) {
    const {
      includeWhitespace = false,
      includeComments = true,
      countNewlines = true
    } = options;

    let countCode = code;

    // Remove comments if not counting them
    if (!includeComments) {
      // Remove single-line comments
      countCode = countCode.replace(/\/\/.*$/gm, '');
      // Remove multi-line comments
      countCode = countCode.replace(/\/\*[\s\S]*?\*\//g, '');
    }

    // Remove whitespace if not counting it
    if (!includeWhitespace) {
      countCode = countCode.replace(/\s/g, '');
    } else if (!countNewlines) {
      // Remove newlines but keep other whitespace if not counting newlines
      countCode = countCode.replace(/\n/g, '');
    }

    return {
      total: code.length,
      counted: countCode.length,
      whitespaceOnly: code.length - countCode.length,
      breakdown: {
        total: code.length,
        withoutWhitespace: code.replace(/\s/g, '').length,
        withoutComments: this.removeComments(code).length,
        withoutCommentsOrWhitespace: this.removeComments(code).replace(/\s/g, '').length,
      }
    };
  }

  // Remove comments from code
  static removeComments(code) {
    let result = code;
    // Remove single-line comments
    result = result.replace(/\/\/.*$/gm, '');
    // Remove multi-line comments
    result = result.replace(/\/\*[\s\S]*?\*\//g, '');
    return result;
  }

  // Suggest optimizations to reduce character count
  static suggestOptimizations(code) {
    const suggestions = [];
    
    // Suggest shorter variable names
    const varMatches = code.match(/\b(var|let|const)\s+([a-zA-Z_$][a-zA-Z0-9_$]*)\s*=/g);
    if (varMatches) {
      const varNames = varMatches.map(match => match.split(' ')[1]);
      const longVars = varNames.filter(name => name.length > 2);
      if (longVars.length > 0) {
        suggestions.push(`Consider using shorter variable names: ${longVars.join(', ')}`);
      }
    }

    // Suggest removing unnecessary whitespace
    if (/\s{2,}/.test(code)) {
      suggestions.push('Remove extra whitespace between operators and keywords');
    }

    // Suggest using shorter alternatives
    if (code.includes('parseInt')) {
      suggestions.push('Consider using unary + operator instead of parseInt for simple conversions');
    }
    
    if (code.includes('toString')) {
      suggestions.push('Consider using template literals or String() instead of .toString()');
    }

    // Suggest using arrow functions if applicable
    if (/(function\s*\([^)]*\)\s*\{)/.test(code)) {
      suggestions.push('Consider using arrow functions for shorter syntax');
    }

    return suggestions;
  }

  // Minify code (remove whitespace and comments)
  static minifyCode(code) {
    // Remove comments
    let minified = this.removeComments(code);
    
    // Remove extra whitespace but preserve string contents
    minified = this.preserveStringsAndMinify(minified);
    
    return minified;
  }

  // Helper to minify code while preserving string literals
  static preserveStringsAndMinify(code) {
    // This is a simplified version - in a real implementation, you'd want a proper parser
    // For now, we'll do a basic approach
    let result = '';
    let inString = false;
    let stringChar = '';
    let i = 0;
    
    while (i < code.length) {
      const char = code[i];
      const nextChar = i < code.length - 1 ? code[i + 1] : '';
      
      // Check for string start/end
      if (!inString && (char === '"' || char === "'" || char === '`')) {
        inString = true;
        stringChar = char;
        result += char;
      } else if (inString && 
                 char === stringChar && 
                 (char !== '`' || (char === '`' && !result.endsWith('\\')))) {
        // Handle template literals (backticks) differently
        if (char !== '`') {
          inString = false;
          stringChar = '';
        }
        result += char;
      } else if (inString) {
        result += char;
      } else {
        // Outside string, can minify
        if (char === ' ' || char === '\t' || char === '\n' || char === '\r') {
          // Check if we need to preserve space (between identifiers, after certain keywords)
          const prevChar = result.length > 0 ? result[result.length - 1] : '';
          const nextNonWs = this.getNextNonWhitespace(code, i + 1);
          
          if (this.shouldPreserveSpace(prevChar, nextNonWs)) {
            result += ' '; // Keep single space
          }
        } else {
          result += char;
        }
      }
      
      i++;
    }
    
    return result;
  }

  // Helper to find next non-whitespace character
  static getNextNonWhitespace(code, start) {
    for (let i = start; i < code.length; i++) {
      const char = code[i];
      if (char !== ' ' && char !== '\t' && char !== '\n' && char !== '\r') {
        return char;
      }
    }
    return '';
  }

  // Determine if space should be preserved
  static shouldPreserveSpace(prevChar, nextChar) {
    const identifierChars = /[a-zA-Z0-9_$]/;
    const operators = /[+\-*/=<>!&|^%]/;
    
    // Preserve space between identifier and identifier
    if (identifierChars.test(prevChar) && identifierChars.test(nextChar)) {
      return true;
    }
    // Preserve space between identifier and operator
    if (identifierChars.test(prevChar) && operators.test(nextChar)) {
      return true;
    }
    // Preserve space after certain keywords
    if (['i', 'r', 'l', 'v', 'c', 't', 'd', 'e', 'f'].includes(prevChar)) {
      // Could be the end of 'if', 'for', 'let', 'var', 'const', 'try', 'do', 'else', 'finally'
      return true;
    }
    
    return false;
  }
}

module.exports = CodeOptimizer;