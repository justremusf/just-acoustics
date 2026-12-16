import { defineField, defineType } from 'sanity'
import { beforeAfterVideos } from '@/data/beforeAfterVideos'

export default defineType({
  name: 'siteSettings',
  title: 'Site Settings',
  type: 'document',
  fields: [
    defineField({
      name: 'phone',
      title: 'Phone Number',
      type: 'string',
      description: 'e.g. +65 8930 1905',
    }),
    defineField({
      name: 'whatsapp',
      title: 'WhatsApp Number',
      type: 'string',
      description: 'Digits only, e.g. 6589301905',
    }),
    defineField({
      name: 'email',
      title: 'Email Address',
      type: 'string',
    }),
    defineField({
      name: 'address',
      title: 'Address',
      type: 'text',
      rows: 2,
    }),
    defineField({
      name: 'socialLinks',
      title: 'Social Links',
      type: 'object',
      fields: [
        defineField({ name: 'instagram', type: 'url', title: 'Instagram' }),
        defineField({ name: 'facebook', type: 'url', title: 'Facebook' }),
        defineField({ name: 'youtube', type: 'url', title: 'YouTube' }),
        defineField({ name: 'linkedin', type: 'url', title: 'LinkedIn' }),
      ],
    }),
    defineField({
      name: 'brandLogos',
      title: 'Client / Brand Logos',
      type: 'array',
      of: [
        {
          type: 'image',
          fields: [{ name: 'alt', type: 'string', title: 'Brand Name' }],
        },
      ],
      description: 'Logos shown in the scrolling ticker on the homepage',
    }),
    defineField({
      name: 'googleReviewLink',
      title: 'Google Review Link',
      type: 'url',
      description: 'Link to your Google Business reviews',
    }),
    defineField({
      name: 'homepageBeforeAfterVideos',
      title: 'Homepage Before & After Videos',
      type: 'array',
      of: [{
        type: 'string',
        options: { list: beforeAfterVideos.map(({ id, title }) => ({ title, value: id })) },
      }],
      description: 'Choose three videos in display order. Leave blank to show Elim, Techcov and Café.',
      options: { sortable: true },
      validation: (rule) => rule.unique().length(3).custom((videos) =>
        !videos || videos.every((id) => beforeAfterVideos.some((video) => video.id === id))
          ? true
          : 'Choose videos from the available list.'
      ),
    }),
    defineField({
      name: 'shopPage',
      title: 'Shop Page',
      type: 'object',
      fields: [
        defineField({ name: 'heroTitle', title: 'Hero Title', type: 'string' }),
        defineField({ name: 'heroDescription', title: 'Hero Description', type: 'text', rows: 3 }),
        defineField({
          name: 'heroImage',
          title: 'Hero Image',
          type: 'image',
          options: { hotspot: true },
          fields: [defineField({ name: 'alt', type: 'string', title: 'Alt Text' })],
        }),
        defineField({ name: 'consultationTitle', title: 'Consultation Card Title', type: 'string' }),
        defineField({ name: 'consultationDescription', title: 'Consultation Card Description', type: 'text', rows: 3 }),
        defineField({
          name: 'consultationImage',
          title: 'Consultation Card Image',
          type: 'image',
          options: { hotspot: true },
          fields: [defineField({ name: 'alt', type: 'string', title: 'Alt Text' })],
        }),
      ],
    }),
  ],
  preview: {
    select: { title: 'email' },
    prepare() {
      return { title: 'Site Settings' }
    },
  },
})
