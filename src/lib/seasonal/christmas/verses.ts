/**
 * Scripture strip verses (KJV). Edit freely.
 * `ta` = Tamil text — leave empty until filled in; the strip shows it under the English when present.
 */
export interface Verse {
	ref: string;
	en: string;
	ta: string;
}

export const verses: Verse[] = [
	{
		ref: 'Luke 2:10–11',
		en: 'Fear not: for, behold, I bring you good tidings of great joy… For unto you is born this day in the city of David a Saviour, which is Christ the Lord.',
		ta: '',
	},
	{
		ref: 'Isaiah 9:6',
		en: 'For unto us a child is born, unto us a son is given… and his name shall be called Wonderful, Counsellor, The mighty God, The everlasting Father, The Prince of Peace.',
		ta: '',
	},
	{
		ref: 'Luke 2:14',
		en: 'Glory to God in the highest, and on earth peace, good will toward men.',
		ta: '',
	},
	{
		ref: 'Matthew 1:23',
		en: '…they shall call his name Emmanuel, which being interpreted is, God with us.',
		ta: '',
	},
	{
		ref: 'Matthew 2:10',
		en: 'When they saw the star, they rejoiced with exceeding great joy.',
		ta: '',
	},
];
