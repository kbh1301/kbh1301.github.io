type InlineSegment = { text: string; bold: boolean };

export const formatInline = (value: string): InlineSegment[] =>
    value.split(/(\*\*[^*]+\*\*)/g).filter(Boolean).map((segment) => {
        const bold = segment.startsWith('**') && segment.endsWith('**');
        return { text: bold ? segment.slice(2, -2) : segment, bold };
    });
