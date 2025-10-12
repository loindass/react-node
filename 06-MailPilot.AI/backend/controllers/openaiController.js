const openai = require("../config/openaiConfig.js");

const openaiController = async (req, res) => {
  try {
    const { prompt } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required" });
    }

    // Send request to OpenAI
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: "You are an expert email writer. Generate an email with a clear subject line and body. Format your response with 'Subject:' on the first line followed by the subject, then 'Body:' on the next line followed by the email body.",
        },
        { role: "user", content: prompt },
      ],
    });

    // Extract response
    const output = completion.choices[0].message.content;

    function parseEmailResponse(response) {
      // If response is already well-formatted with Subject and Body markers
      if (response.includes('Subject:') && response.includes('Body:')) {
        const subjectMatch = response.match(/Subject:\s*(.*?)(?=\s*Body:|\s*$)/s);
        const bodyMatch = response.match(/Body:\s*(.*)/s);
        
        if (subjectMatch && bodyMatch) {
          return {
            subject: subjectMatch[1].trim(),
            body: cleanBodyText(bodyMatch[1].trim())
          };
        }
      }

      // If no clear markers, try to extract subject from first line
      const lines = response.split('\n').filter(line => line.trim());
      
      if (lines.length === 0) {
        throw new Error('Empty response from OpenAI');
      }

      // Assume first line is subject if it's short and relevant
      let subject = lines[0].trim();
      let body = response;

      // Clean up subject line if it contains markers
      subject = subject.replace(/^(Subject:\s*)/i, '').trim();
      
      // If we found a subject in first line, use the rest as body
      if (lines.length > 1 && subject.length < 100) { // Reasonable subject length
        body = lines.slice(1).join('\n').trim();
        // Remove any "Body:" marker from the beginning of body
        body = body.replace(/^(Body:\s*)/i, '').trim();
      } else {
        // If first line doesn't look like a subject, use a default
        subject = "Email Subject";
        body = response;
      }

      return {
        subject: subject,
        body: cleanBodyText(body)
      };
    }

    function cleanBodyText(body) {
      if (!body) return '';

      // Split into lines and clean each line
      const lines = body.split('\n');
      const cleanedLines = [];

      for (let line of lines) {
        let cleanedLine = line
          .replace(/y absence, and I will be available via email for any critical matters, should the need arise\.\s*y absence, and I/g, '')
          .replace(/y aby y y absey y y y y y y y/g, '')
          .replace(/y absence, and Iy aby aby aby/g, '')
          .replace(/y absy absy absy absence,/g, '')
          .replace(/y absence, and I wy absence, and I w/g, '')
          .replace(/y cy absencey absence,/g, '')
          .replace(/y absy absy absy/g, '')
          .replace(/available via email for any critical may/g, 'available via email for any critical')
          .replace(/available via email for any critical matters, should the need y/g, 'available via email for any critical matters, should the need')
          .replace(/y absencey absence,/g, '')
          .replace(/\s*\[Colleague's Name\] during my\s*y\s*absence/g, " [Colleague's Name] during my absence")
          .replace(/available via email for any\s*y\s*absence/g, 'available via email for any')
          .replace(/\s+/g, ' ')
          .trim();

        if (cleanedLine) {
          cleanedLines.push(cleanedLine);
        }
      }

      return cleanedLines.join('\n\n');
    }

    const emailObject = parseEmailResponse(output);
    console.log('Subject:', emailObject.subject);
    console.log('Body:');
    console.log(emailObject.body);

    // Send response back to client
    res.status(200).json({
      subject: emailObject.subject,
      body: emailObject.body
    });

  } catch (error) {
    console.error("Error generating email:", error);
    res.status(500).json({ 
      error: "Failed to generate email",
      details: error.message 
    });
  }
}

module.exports = openaiController;