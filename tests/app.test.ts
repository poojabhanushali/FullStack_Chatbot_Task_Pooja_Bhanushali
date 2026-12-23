import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { matchChatbotReply } from '../src/services/chatbotEngine.ts';
import {
  chatMessageSchema,
  createEnquirySchema,
  enquiryQuerySchema,
  isValidPhone,
  sanitizeText,
  updateEnquirySchema,
} from '../src/validators/enquiry.ts';

describe('DroneTV Rule-Based Chatbot Engine', () => {
  it('matches all 7 predefined questions accurately', () => {
    const cases: Array<[string, string]> = [
      ['What services does DroneTV provide?', 'services'],
      ['What courses or training are available?', 'courses'],
      ['How can I contact DroneTV?', 'contact'],
      ['How can I register?', 'register'],
      ['I am interested in a service.', 'service_interest'],
      ['I am a student.', 'student'],
      ['I want to speak with someone.', 'speak'],
    ];

    for (const [prompt, expectedIntent] of cases) {
      const result = matchChatbotReply(prompt);
      assert.equal(result.intent, expectedIntent, `Prompt failed: ${prompt}`);
      assert.ok(result.reply.length > 20, `Reply too short for: ${prompt}`);
    }
  });

  it('handles variations without misclassifying student vs courses', () => {
    assert.equal(
      matchChatbotReply('I am a college fresher looking for learning paths').intent,
      'student',
    );
    assert.equal(
      matchChatbotReply('What is the drone course fee and batch schedule?').intent,
      'courses',
    );
    assert.equal(
      matchChatbotReply('Tell me about GIS photogrammetry and LiDAR').intent,
      'services',
    );
    assert.equal(
      matchChatbotReply('Where is your Hyderabad office?').intent,
      'contact',
    );
    assert.equal(
      matchChatbotReply('How do I sign up for a listing?').intent,
      'register',
    );
    assert.equal(
      matchChatbotReply('Need to hire a vendor for an enterprise project').intent,
      'service_interest',
    );
    assert.equal(
      matchChatbotReply('Can I request a callback from an advisor?').intent,
      'speak',
    );
  });

  it('returns graceful fallback for unknown questions', () => {
    const result = matchChatbotReply('What is the weather on Neptune?');
    assert.equal(result.intent, 'fallback');
    assert.equal(result.suggestEnquiry, true);
    assert.ok(result.quickReplies.length >= 5);
  });

  it('strips punctuation safely and greets hello', () => {
    assert.equal(matchChatbotReply('hi!').intent, 'greeting');
    assert.equal(matchChatbotReply('I am a student').intent, 'student');
  });
});

describe('Enquiry Validation & Sanitization', () => {
  it('strips HTML tags and control characters', () => {
    assert.equal(
      sanitizeText('  <b>Hello</b>\u0007 <script>x</script> '),
      'Hello x',
    );
  });

  it('validates international and local phone formats', () => {
    assert.equal(isValidPhone('+91 7520123555'), true);
    assert.equal(isValidPhone('(040) 1234-5678'), true);
    assert.equal(isValidPhone('12345'), false);
    assert.equal(isValidPhone('abc-def-ghij'), false);
    assert.equal(isValidPhone('1234567890123456789'), false);
  });

  it('accepts valid enquiry payload and normalizes email', () => {
    const parsed = createEnquirySchema.safeParse({
      fullName: '  Riya Verma  ',
      email: 'RIYA@Example.COM',
      phone: '+91 98765 43210',
      userType: 'Student',
      interest: 'DGCA Remote Pilot Certificate (RPC) Pathways',
      message: 'Please share details on upcoming pilot training pathways.',
      source: 'Chatbot',
    });

    assert.equal(parsed.success, true);
    if (parsed.success) {
      assert.equal(parsed.data.fullName, 'Riya Verma');
      assert.equal(parsed.data.email, 'riya@example.com');
    }
  });

  it('rejects empty, invalid, and whitespace-only enquiry payloads', () => {
    assert.equal(createEnquirySchema.safeParse({}).success, false);
    assert.equal(
      createEnquirySchema.safeParse({
        fullName: '   ',
        email: 'bad',
        phone: '11',
        userType: 'Admin',
        interest: ' ',
        message: 'short',
      }).success,
      false,
    );
  });

  it('rejects empty update objects and validates pagination queries', () => {
    assert.equal(updateEnquirySchema.safeParse({}).success, false);
    assert.equal(
      updateEnquirySchema.safeParse({ status: 'Contacted' }).success,
      true,
    );
    assert.equal(
      enquiryQuerySchema.safeParse({ sortBy: 'password' }).success,
      false,
    );
    assert.equal(
      chatMessageSchema.safeParse({ sessionKey: 'bad key!', message: 'hi' }).success,
      false,
    );
  });
});
