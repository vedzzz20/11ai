/* Curated from the CBSE Class XI AI Student Handbook (Subject Code 843)
   and NCERT Employability Skills Class XI. No network calls or API keys. */
(() => {
  const q = (question, options, answer, why) => ({ question, options, answer, why });
  const modules = [
    {
      id: 'ai1', group: 'PART B · SUBJECT-SPECIFIC', unit: 'UNIT 01', title: 'AI for Everyone', short: 'What AI is, where it came from, and how it learns.', minutes: 5, marks: '4 theory marks',
      overview: 'Artificial Intelligence combines computer science and data to help machines recognise patterns, make predictions and solve problems. The important exam skill here is distinguishing AI, its domains and its learning methods.',
      keywords: ['AI', 'ML', 'DL', 'NLP', 'Computer Vision', 'Statistical Data', 'Neural Network', 'Training Data'],
      cards: [
        { front: 'What is Artificial Intelligence?', back: 'A field of computer science that uses data and computational methods to enable machines to perform tasks that normally require human intelligence, such as recognising patterns, understanding language and making predictions.' },
        { front: 'AI, Machine Learning and Deep Learning: how do they relate?', back: 'AI is the broad field. Machine Learning (ML) is a subset of AI in which systems learn patterns from data. Deep Learning (DL) is a subset of ML that uses multi-layer artificial neural networks to learn complex representations, often from large datasets.' },
        { front: 'The three AI domains in this handbook', back: 'Statistical Data: structured numerical, categorical or alphanumeric data and patterns. NLP: text and speech. Computer Vision: images and videos. Match the input type to the domain.' },
        { front: 'Structured, semi-structured and unstructured data', back: 'Structured: organised rows/columns, e.g. a spreadsheet. Semi-structured: has tags or metadata but not a rigid table, e.g. JSON or a post with hashtags. Unstructured: no fixed schema, e.g. images, audio, free text and video.' },
        { front: 'Narrow, Broad and General AI', back: 'Narrow AI performs a specific task. Broad AI handles a wider family of related tasks within a domain. General AI would perform a wide range of intellectual tasks at human level; it has not been achieved. Artificial Superintelligence is a hypothetical level beyond human capability.' },
        { front: 'Supervised, Unsupervised and Reinforcement Learning', back: 'Supervised: learns from labelled input-output examples. Unsupervised: finds patterns in unlabelled data. Reinforcement: an agent interacts with an environment, takes actions and learns through rewards or penalties.' },
        { front: 'Key AI history milestones', back: '1950: Alan Turing proposed the imitation game, later called the Turing Test. 1956: Dartmouth workshop, organised by John McCarthy, helped establish AI as a field and popularised the term. The 1980s saw an AI winter; the 21st century saw renewed progress through computing power, data and algorithms.' },
        { front: 'Benefits and limitations of AI', back: 'Benefits: efficiency/productivity, data-informed decisions, innovation, and progress in science/healthcare. Limitations: job displacement, bias and misuse, poor explainability, and privacy/security risks. AI should support—not blindly replace—human judgement.' }
      ],
      questions: [
        q('A system learns to identify spam using thousands of emails labelled “spam” or “not spam”. Which method is this?', ['Unsupervised learning', 'Supervised learning', 'Reinforcement learning', 'Manual automation'], 1, 'The training examples include the correct labels, so the model learns an input-to-label mapping.'),
        q('A music app groups listeners by similar listening patterns without being given group labels. This is:', ['Supervised learning', 'Unsupervised learning', 'Reinforcement learning', 'Rule-based automation'], 1, 'Unsupervised learning discovers patterns or clusters in unlabelled data.'),
        q('Which AI domain is most directly used to interpret an X-ray image?', ['Natural Language Processing', 'Statistical Data only', 'Computer Vision', 'Speech Synthesis'], 2, 'An X-ray is visual data. Computer Vision analyses images and video.'),
        q('Which statement correctly describes Deep Learning?', ['It is broader than AI', 'It uses multi-layer neural networks', 'It never needs data', 'It is the same as a spreadsheet'], 1, 'Deep Learning is a subset of ML that relies on multi-layer artificial neural networks.'),
        q('Who proposed the imitation game in 1950?', ['John McCarthy', 'Alan Turing', 'Marvin Minsky', 'Guido van Rossum'], 1, 'Alan Turing proposed the imitation game, which became known as the Turing Test.'),
        q('A basic timer follows fixed instructions and never learns from data. Is it AI?', ['Yes, every electronic device is AI', 'Yes, because it is automatic', 'No, it is fixed-rule automation', 'Only if it has a screen'], 2, 'Automation alone is not AI. The system must show some learning, pattern recognition or adaptive decision-making.'),
        q('Which is a key limitation of complex AI models?', ['They cannot process data', 'They always explain every decision', 'They may lack explainability', 'They cannot make predictions'], 2, 'Some complex models are difficult to interpret, making their decisions hard to explain.'),
        q('A robot tries actions in a maze and receives points for reaching the exit. Which learning approach fits?', ['Supervised', 'Unsupervised', 'Reinforcement', 'Nominal'], 2, 'An agent learns by interacting with an environment and maximising cumulative reward.')
      ],
      reward: 'Flattened rice supremacy. 💙 Somewhere in the universe, “Poha” is still an elite nickname—and yes, the blue heart belongs in the lore.'
    },
    {
      id: 'ai2', group: 'PART B · SUBJECT-SPECIFIC', unit: 'UNIT 02', title: 'Your Future in AI', short: 'Careers, skills, tools and industries.', minutes: 5, marks: '6 theory marks',
      overview: 'AI is not one job. The unit focuses on the growing demand for AI professionals, role specialisations, the technical and soft skills they need, and where those skills are applied.',
      keywords: ['AI Engineer', 'Data Scientist', 'ML Engineer', 'NLP Engineer', 'Computer Vision', 'TensorFlow', 'NumPy', 'SciPy'],
      cards: [
        { front: 'Why is demand for AI professionals growing?', back: 'Organisations generate more data and want to automate tasks, improve decisions, personalise services and solve complex problems. AI skills are used across many industries, not only technology companies.' },
        { front: 'Common AI career roles', back: 'AI Engineer: builds AI-powered systems. Data Scientist: collects, analyses and interprets data. ML Engineer: develops and deploys learning models. NLP Engineer: works with language systems. Computer Vision Engineer: works with image/video understanding. Robotics Engineer: combines sensing, control and intelligent behaviour.' },
        { front: 'Technical skills vs soft skills', back: 'Technical: programming (Python, R, Java, C++), statistics, probability, linear algebra, ML/DL, neural networks and data tools. Soft: communication, teamwork, critical thinking, problem-solving, decision-making, time management and adaptability.' },
        { front: 'Tools: remember what each one does', back: 'Python: general-purpose programming. R: statistics and data analysis. Java/C++: software and system development. NumPy: numerical arrays and mathematics. SciPy: scientific computing. TensorFlow: ML/DL development platform. Scikit-learn: accessible machine-learning tools. Pandas: tabular data handling.' },
        { front: 'Where is AI used?', back: 'Healthcare: imaging and decision support. Finance: fraud detection and risk analysis. Retail: recommendations and demand forecasts. Transport/automotive: route planning and driver assistance. Agriculture: crop monitoring. Education: adaptive learning. Entertainment: recommendations and content tools.' }
      ],
      questions: [
        q('Which role most directly focuses on collecting, analysing and interpreting data?', ['Data Scientist', 'NLP Engineer only', 'Network Administrator', 'Graphic Designer'], 0, 'Data Scientists turn data into insights and support data-driven decisions.'),
        q('Which tool is an open-source machine-learning platform used to build sophisticated AI applications?', ['LibreOffice Writer', 'TensorFlow', 'PowerPoint', 'Paint'], 1, 'TensorFlow provides tools and libraries for developing machine-learning and deep-learning systems.'),
        q('Which is a soft skill?', ['Linear algebra', 'Python syntax', 'Teamwork', 'Neural-network architecture'], 2, 'Teamwork is a behavioural/interpersonal skill; the others are technical knowledge.'),
        q('A hospital uses a model to help interpret medical images. Which specialisation is most relevant?', ['Computer Vision Engineer', 'Accountant', 'Web copywriter', 'Database typist'], 0, 'Medical images are visual inputs, so Computer Vision expertise is relevant.'),
        q('Why is continuous learning important in AI?', ['AI tools and methods evolve quickly', 'AI careers never change', 'It removes the need for fundamentals', 'It guarantees a job'], 0, 'The field changes quickly, so professionals must keep updating their skills and knowledge.')
      ],
      reward: 'The legendary book-bouquet idea: five Powerless books together, because apparently ordinary bouquets are simply underperforming.'
    },
    {
      id: 'ai3', group: 'PART B · SUBJECT-SPECIFIC', unit: 'UNIT 03', title: 'Python Programming', short: 'Syntax, data types, control flow, CSV and libraries.', minutes: 12, marks: '10 theory marks',
      overview: 'This is the heaviest theory unit in the CBSE scheme. Be able to identify Python tokens, predict basic outputs, distinguish data types, use decisions and loops, and name the purpose of the data-science libraries.',
      keywords: ['Token', 'Keyword', 'Identifier', 'Literal', 'Operator', 'Punctuator', 'Casting', 'List', 'Tuple', 'CSV', 'NumPy', 'Pandas', 'Scikit-learn'],
      cards: [
        { front: 'Python: origin and features', back: 'Created by Guido van Rossum and first released in 1991. It is high-level, interpreted, free/open-source, cross-platform and known for readable syntax. Python supports ASCII and Unicode characters.' },
        { front: 'The five token groups', back: 'Tokens are the smallest meaningful units of code: keywords (reserved words), identifiers (names), literals (fixed values), operators (perform operations) and punctuators (symbols that structure code).' },
        { front: 'Identifier rules', back: 'An identifier names a variable, function or other object. It cannot start with a digit, cannot be a reserved keyword and should not contain spaces or special symbols (underscore is allowed). Python is case-sensitive.' },
        { front: 'Python data types', back: 'int: whole numbers; float: decimals; complex: real + imaginary; bool: True/False; str: text; list: ordered, mutable collection in [ ]; tuple: ordered, immutable collection in ( ); set: unique values in { }; dict: key-value pairs in {key: value}.' },
        { front: 'Mutable vs immutable', back: 'Lists, sets and dictionaries can be changed after creation (mutable). Strings and tuples cannot be changed in place (immutable). A set stores unique values and is not an index-based sequence.' },
        { front: 'input(), print(), comments and type conversion', back: 'input() reads user input as a string. Use int(), float() or str() to convert types when needed. print() displays output. A # begins a comment; comments are ignored during execution and improve readability.' },
        { front: 'Operators: know the categories', back: 'Arithmetic: + - * / %; relational: == != < > <= >=; assignment: =, +=, -=; logical: and/or/not; bitwise: &, |, ^, <<, >>; identity: is/is not; membership: in/not in.' },
        { front: 'Selection and iteration', back: 'if / elif / else choose a path based on a condition. for repeats over a sequence or range. while repeats while a condition remains true. break exits a loop; continue skips to the next iteration.' },
        { front: 'CSV, Series and DataFrame', back: 'CSV = Comma-Separated Values, a plain-text table format. Pandas read_csv() loads a CSV. A Series is a one-dimensional labelled array; a DataFrame is a two-dimensional table with rows and columns.' },
        { front: 'What do the main Python libraries do?', back: 'NumPy: fast numerical arrays and mathematical operations. Pandas: data cleaning, organisation and analysis using Series/DataFrames. Scikit-learn: machine-learning algorithms and tools for model training, prediction and evaluation.' }
      ],
      questions: [
        q('Which one is a Python keyword?', ['student_name', 'while', '2value', 'marks-list'], 1, 'while is a reserved Python keyword used to create a loop.'),
        q('What is the data type of x in x = "45"?', ['int', 'float', 'str', 'bool'], 2, 'Quotation marks make 45 a string literal, not a numeric value.'),
        q('Which statement about input() is correct?', ['It always returns an integer', 'It returns a string', 'It prints output', 'It ends a loop'], 1, 'input() returns text as a string. Convert it with int() or float() when necessary.'),
        q('Which collection is ordered and mutable?', ['Tuple', 'String', 'List', 'Integer'], 2, 'A Python list is an ordered, mutable collection written with square brackets.'),
        q('Which operator checks equality?', ['=', '==', '!=', '+='], 1, '= assigns a value; == compares two values for equality.'),
        q('What does continue do inside a loop?', ['Ends the whole program', 'Exits the loop permanently', 'Skips the current iteration', 'Restarts the computer'], 2, 'continue skips the remaining body of the current iteration and proceeds to the next one.'),
        q('Which library is most directly used for numerical arrays?', ['NumPy', 'Pandas', 'Scikit-learn', 'Writer'], 0, 'NumPy provides efficient multidimensional arrays and mathematical operations.'),
        q('Which Pandas structure is two-dimensional?', ['Series', 'DataFrame', 'Tuple', 'Scalar'], 1, 'A DataFrame is a two-dimensional table; a Series is one-dimensional.'),
        q('What does CSV stand for?', ['Computer System Values', 'Comma-Separated Values', 'Code Sequence Variable', 'Column Storage Version'], 1, 'CSV is a text format where values are separated by commas.'),
        q('Which library is especially associated with machine-learning algorithms?', ['Scikit-learn', 'NumPy only', 'Matplotlib only', 'IDLE'], 0, 'Scikit-learn includes tools for classification, regression, clustering, model selection and evaluation.'),
        q('Which expression converts the string "18" to an integer?', ['str("18")', 'int("18")', 'float("18") only', 'input("18")'], 1, 'int() converts a valid numeric string to an integer.'),
        q('Which is a valid identifier?', ['2marks', 'class', 'total_marks', 'total-marks'], 2, 'An identifier may begin with a letter or underscore and can contain underscores; it cannot be a keyword or contain a hyphen.')
      ],
      reward: '“Memories, alas, have a way of fading over time.” This little capsule disagrees. Some tiny details deserve permanent storage.'
    },
    {
      id: 'ai4', group: 'PART B · SUBJECT-SPECIFIC', unit: 'UNIT 04', title: 'The Capstone Project', short: 'Find a real problem, understand people, design a solution.', minutes: 8, marks: '6 theory marks',
      overview: 'A Capstone Project brings together what students have learned to solve a real-world problem. The examiner may ask the purpose of the project, problem decomposition, 5W1H, Design Thinking, empathy maps or Sustainable Development Goals.',
      keywords: ['Capstone', 'Problem Decomposition', '5W1H', 'Design Thinking', 'Empathy Map', 'Ideation', 'Prototype', 'SDGs'],
      cards: [
        { front: 'What is a Capstone Project?', back: 'A substantial, practical project that integrates learning and skills to investigate and solve an authentic real-world problem. It connects classroom knowledge with a useful solution.' },
        { front: 'Problem decomposition', back: 'Restate the problem clearly; break it into a few large parts; split complicated parts into smaller tasks; solve and test one small part at a time; then integrate the parts.' },
        { front: '5W1H: the six problem questions', back: 'Who is affected? What is happening? Where does it happen? When does it happen? Why does it happen / why solve it? How might it be solved? These questions make a vague issue specific.' },
        { front: 'The five Design Thinking stages', back: 'Empathise → Define → Ideate → Prototype → Test. Understand people first, frame the right problem, generate ideas, make a simple representation, then test and improve it.' },
        { front: 'Empathy map', back: 'A way to understand a user by recording what they SAY, THINK, DO and FEEL. It helps a team see the problem from the user’s perspective rather than assuming what the user needs.' },
        { front: 'Ideation and prototypes', back: 'Ideation generates multiple possible solutions (e.g. brainstorming, mind maps, individual brainstorming). A prototype is an early, simple model—drawing, poster, mock-up or role-play—used to gather feedback before building the final solution.' },
        { front: 'SDGs and AI problem types', back: 'The UN Sustainable Development Goals connect projects to global challenges such as health, education, clean energy and sustainable cities. Problem prompts: Which category? Classification. How much/how many? Regression. Which group? Clustering. Is this unusual? Anomaly detection. Which option? Recommendation.' }
      ],
      questions: [
        q('What is the correct order of Design Thinking stages?', ['Define → Test → Empathise → Ideate → Prototype', 'Empathise → Define → Ideate → Prototype → Test', 'Ideate → Empathise → Prototype → Define → Test', 'Prototype → Define → Test → Ideate → Empathise'], 1, 'The usual sequence is Empathise, Define, Ideate, Prototype and Test.'),
        q('In 5W1H, which question explores the way a solution could work?', ['Who', 'When', 'How', 'Where'], 2, 'How focuses on possible methods or approaches to solve the problem.'),
        q('Which empathy-map quadrant captures a user’s worries and hopes?', ['Says', 'Thinks', 'Does', 'Feels'], 3, 'The FEELS quadrant records emotions, worries, frustrations and hopes.'),
        q('A team draws a paper screen for a proposed app and shows it to users. This is a:', ['Final product', 'Prototype', 'Training label', 'Dataset'], 1, 'A simple model used to gather feedback is a prototype.'),
        q('“Which option should be taken?” most closely maps to:', ['Classification', 'Regression', 'Clustering', 'Recommendation'], 3, 'Recommendation systems suggest the most suitable option.'),
        q('Why align a Capstone problem with an SDG?', ['To make it longer', 'To connect it to a recognised sustainable-development challenge', 'To avoid testing', 'To remove the user'], 1, 'SDGs help connect projects to meaningful social, economic and environmental goals.')
      ],
      reward: 'A Little Universe began as a birthday idea: a small universe built from ordinary conversations, oddly specific details and a lot of care.'
    },
    {
      id: 'ai5', group: 'PART B · SUBJECT-SPECIFIC', unit: 'UNIT 05', title: 'Data Literacy', short: 'Collect, explore, analyse and prepare data.', minutes: 9, marks: '6 theory marks',
      overview: 'Data literacy means being able to read, understand, analyse and communicate with data. This unit links data collection, measurement scales, statistics, visualisation, matrices and preprocessing to AI model quality.',
      keywords: ['Primary Data', 'Secondary Data', 'Nominal', 'Ordinal', 'Interval', 'Ratio', 'Mean', 'Median', 'Mode', 'Variance', 'Standard Deviation', 'Matrix'],
      cards: [
        { front: 'What is data literacy?', back: 'The ability to read, understand, create, analyse and communicate data meaningfully. It helps people make evidence-informed decisions and question the quality of information.' },
        { front: 'Primary vs secondary data', back: 'Primary data is collected first-hand for the current purpose (surveys, interviews, observation, experiments). Secondary data already exists (books, journals, websites, databases, social posts, public datasets). Web scraping extracts selected information from websites.' },
        { front: 'Four levels of measurement', back: 'Nominal: named categories, no order (eye colour). Ordinal: ranked categories, unequal/unknown gaps (ratings). Interval: ordered, equal differences, no true zero (°C). Ratio: equal intervals plus a true zero, so ratios are meaningful (weight, distance, age).' },
        { front: 'Mean, median and mode', back: 'Mean = sum ÷ number of values; sensitive to extremes. Median = middle value after sorting; useful with outliers/skewed data. Mode = most frequent value; useful for the most common category/value.' },
        { front: 'Variance and standard deviation', back: 'Both describe spread. Variance is the average squared deviation from the mean (depending on population/sample convention). Standard deviation is the square root of variance and is expressed in the original unit. Small values mean data is clustered near the mean.' },
        { front: 'Choose the right graph', back: 'Line graph: change/trend over time. Bar chart: compare categories. Histogram: frequency distribution of continuous values in bins. Scatter plot: relationship/correlation between two numerical variables. Pie chart: parts of a whole.' },
        { front: 'Matrices in data and images', back: 'A matrix is a rectangular arrangement of values in rows and columns. Its order is rows × columns. Images can be represented as pixel matrices. Addition/subtraction require matrices of the same order. Transpose swaps rows and columns.' },
        { front: 'Data preprocessing: the main jobs', back: 'Cleaning: handle missing values, outliers, inconsistent entries and duplicates. Transformation: change format/scale. Reduction: reduce size while retaining useful information. Integration: combine sources. Normalisation: bring values to a comparable scale. Feature selection: keep useful input variables.' },
        { front: 'Why split and evaluate data?', back: 'A model is trained on examples and evaluated on separate unseen data to estimate how well it generalises. Poor-quality, biased or leaked data can create misleading results. The training process should not be judged only on the data it memorised.' }
      ],
      questions: [
        q('A student interviews shopkeepers to collect original information for a project. This is:', ['Secondary data', 'Primary data', 'Synthetic data', 'Duplicate data'], 1, 'The student collected the information first-hand for the project, so it is primary data.'),
        q('Which scale has order but does not have measurable equal gaps between categories?', ['Nominal', 'Ordinal', 'Interval', 'Ratio'], 1, 'Ordinal data can be ranked, but the distances between ranks are not known to be equal.'),
        q('Temperature in degrees Celsius is usually treated as which scale?', ['Nominal', 'Ordinal', 'Interval', 'Ratio'], 2, 'Celsius has meaningful differences but zero is not an absolute zero.'),
        q('Which measure is usually least affected by an extremely high outlier?', ['Mean', 'Median', 'Variance', 'Range'], 1, 'The median depends on the middle position after sorting, rather than the magnitude of every value.'),
        q('Which graph best displays the relationship between hours studied and marks scored?', ['Pie chart', 'Histogram', 'Scatter plot', 'Bar chart of names'], 2, 'A scatter plot displays paired numerical observations and helps reveal association.'),
        q('What does a transpose of a matrix do?', ['Deletes all values', 'Swaps rows and columns', 'Sorts values alphabetically', 'Finds the mean'], 1, 'Transpose interchanges the rows and columns.'),
        q('A dataset contains the same student record twice. Which preprocessing step addresses this?', ['Duplicate removal', 'Feature generation', 'Prediction', 'Clustering'], 0, 'Duplicate records are identified and removed during data cleaning.'),
        q('Standard deviation is:', ['The square root of variance', 'The square of the mean', 'The most frequent value', 'The middle value'], 0, 'Standard deviation is the square root of variance and describes spread in the original measurement unit.'),
        q('Which source is secondary data?', ['A new interview you conduct', 'Your own experiment', 'A published government dataset', 'A fresh observation'], 2, 'A published dataset already exists and is being reused, so it is secondary data.'),
        q('Which chart is most suitable for showing the distribution of continuous test scores?', ['Histogram', 'Pie chart', 'Network diagram', 'Icon list'], 0, 'A histogram groups numerical values into bins to show a frequency distribution.')
      ],
      reward: 'The tiny detail that started the memory project: “memories have a way of fading.” That is precisely why the little universe keeps its fragments.'
    },
    {
      id: 'ai6', group: 'PART B · SUBJECT-SPECIFIC', unit: 'UNIT 06', title: 'Machine Learning Algorithms', short: 'Regression, classification and clustering.', minutes: 11, marks: '9 theory marks',
      overview: 'Understand the type of learning first, then identify the problem. Regression predicts a continuous number, classification predicts a class label, and clustering groups unlabelled examples by similarity.',
      keywords: ['Supervised', 'Unsupervised', 'Regression', 'Classification', 'Clustering', 'Correlation', 'Pearson r', 'KNN', 'K-Means'],
      cards: [
        { front: 'The ML map', back: 'Supervised learning uses labelled data: regression and classification. Unsupervised learning uses unlabelled data to discover structure: clustering. Reinforcement learning learns actions through rewards and penalties.' },
        { front: 'Regression', back: 'A supervised method that predicts a continuous numerical value, such as house price, temperature or demand. It models the relationship between dependent output and one or more independent inputs.' },
        { front: 'Correlation', back: 'Positive: variables tend to increase together. Negative: one tends to decrease as the other increases. Zero: no linear association is apparent. Pearson’s r measures linear correlation from -1 to +1; correlation does not prove causation.' },
        { front: 'Simple vs multiple linear regression', back: 'Simple linear regression uses one independent variable. Multiple linear regression uses two or more independent variables. A simple line is often written y = mx + c, where m is slope and c is intercept.' },
        { front: 'Classification', back: 'A supervised task that assigns an input to a predefined class/label. Binary: two classes. Multi-class: one of several classes. Multi-label: several labels can apply to one example. Imbalanced: classes have very unequal numbers of examples.' },
        { front: 'K-Nearest Neighbours (KNN)', back: 'For a new point, find its K nearest training examples using a distance/similarity measure; use the majority class among those neighbours. The choice of K matters.' },
        { front: 'Clustering', back: 'An unsupervised technique that groups similar data points without predefined labels. The algorithm discovers groups from features and similarity.' },
        { front: 'Clustering families', back: 'Partitioning (e.g. K-Means): divides observations into K groups. Density-based: connects dense regions and separates sparse regions. Distribution-based: assumes a probability distribution (e.g. Gaussian mixtures). Hierarchical: builds a tree/dendrogram; clusters are chosen by cutting the tree.' },
        { front: 'K-Means: the sequence', back: 'Choose K → initialise K centroids → assign every point to its nearest centroid → recompute each centroid from its cluster → reassign and repeat until assignments stabilise. K must be chosen beforehand; outliers and initial centroids can affect results.' }
      ],
      questions: [
        q('Predicting a student’s final numerical score from attendance and practice hours is:', ['Classification', 'Regression', 'Clustering', 'Tokenisation'], 1, 'The target is a continuous numerical quantity, so regression is appropriate.'),
        q('Sorting emails into “spam” and “not spam” is:', ['Regression', 'Classification', 'Clustering', 'Dimensionality only'], 1, 'The output is one of two predefined class labels: binary classification.'),
        q('Grouping shoppers by similar purchase behaviour when no group labels are given is:', ['Supervised regression', 'Clustering', 'Binary classification', 'Rule-based printing'], 1, 'Clustering discovers groups in unlabelled data and is an unsupervised method.'),
        q('A Pearson correlation coefficient of -0.9 indicates:', ['Strong negative linear association', 'Strong positive linear association', 'No linear association', 'Proof that X causes Y'], 0, 'Values close to -1 indicate strong negative linear correlation; they do not prove causation.'),
        q('Which regression uses two or more independent variables?', ['Simple linear regression', 'Multiple linear regression', 'Binary classification', 'K-Means'], 1, 'Multiple regression uses multiple predictors to estimate one dependent variable.'),
        q('How does KNN decide a class for a new point?', ['By averaging every feature into a mean', 'By majority vote of its K nearest neighbours', 'By selecting the largest centroid', 'By reading a human label at runtime'], 1, 'KNN looks at the nearest labelled examples and normally uses their majority class.'),
        q('Which statement about K-Means is correct?', ['K is never needed', 'It is supervised', 'The number of clusters K is specified before fitting', 'It uses only text tokens'], 2, 'K-Means requires the user to specify K, the desired number of clusters.'),
        q('A dendrogram is associated with:', ['Hierarchical clustering', 'Linear regression', 'Binary classification', 'NLP tokenisation'], 0, 'Hierarchical clustering builds a tree-like structure called a dendrogram.'),
        q('Which is a limitation of linear regression?', ['It is always impossible to interpret', 'Outliers can strongly affect the model', 'It only handles images', 'It cannot use numerical inputs'], 1, 'Outliers can disproportionately influence the fitted regression line and predictions.'),
        q('Which problem type asks “Is this unusual?”', ['Recommendation', 'Anomaly detection', 'Regression', 'Translation'], 1, 'Anomaly detection identifies observations that differ significantly from expected patterns.')
      ],
      reward: 'Red hearts, then blue hearts. A tiny chat detail became a whole inside joke about which colour was saved for special people.'
    },
    {
      id: 'ai7', group: 'PART B · SUBJECT-SPECIFIC', unit: 'UNIT 07', title: 'Linguistics & Computer Science', short: 'How computers process human language.', minutes: 6, marks: '5 theory marks',
      overview: 'Natural Language Processing (NLP) lets computers work with human language. The challenge is that language is ambiguous, context-dependent and full of slang, sarcasm, implied meaning and multiple meanings.',
      keywords: ['NLP', 'NLU', 'NLG', 'Lexical', 'Syntax', 'Semantics', 'Discourse', 'Pragmatics', 'Chatbot', 'Sentiment'],
      cards: [
        { front: 'What is NLP?', back: 'Natural Language Processing is the AI area that enables computers to analyse, understand, interpret or generate human language in text and speech.' },
        { front: 'NLP, NLU and NLG', back: 'NLP is the broad field. Natural Language Understanding (NLU) focuses on meaning, intent and information. Natural Language Generation (NLG) produces readable human-language text or speech.' },
        { front: 'Why is human language difficult for AI?', back: 'Words can have multiple meanings; grammar can be complex; context changes meaning; people use idioms, slang, sarcasm, implied meaning and cultural references. The same words can mean different things in different situations.' },
        { front: 'Five phases of NLP', back: 'Lexical: break text into tokens/words. Syntactic: analyse grammar and structure. Semantic: interpret literal meaning. Discourse: connect meaning across sentences and conversation. Pragmatic: infer intended meaning using context and real-world knowledge.' },
        { front: 'Emotion detection vs sentiment analysis', back: 'Emotion detection identifies specific emotions such as anger, joy or sadness. Sentiment analysis identifies overall polarity/tone such as positive, negative or neutral (sometimes with strength).' },
        { front: 'Rule-based vs AI-powered chatbots', back: 'Rule-based chatbots follow predefined rules and decision trees; they are predictable but limited to programmed paths. AI-powered chatbots use NLP/ML to interpret varied input and personalise responses, but may be costly, biased or less transparent.' },
        { front: 'Frontend and backend of a chatbot', back: 'Frontend is the user-facing messaging/voice interface. Backend contains the application logic, data access and processing that generate the response and may maintain conversation context.' }
      ],
      questions: [
        q('Which NLP phase analyses grammatical structure?', ['Lexical', 'Syntactic', 'Pragmatic', 'Discourse'], 1, 'Syntactic analysis checks how words are arranged according to grammar.'),
        q('Which phase connects meaning across multiple sentences?', ['Discourse integration', 'Tokenisation only', 'Punctuation', 'Data cleaning'], 0, 'Discourse integration uses surrounding sentences and conversation context.'),
        q('Identifying whether a review is positive, negative or neutral is:', ['Emotion detection', 'Sentiment analysis', 'Computer Vision', 'Clustering'], 1, 'Sentiment analysis classifies the overall polarity or tone of language.'),
        q('A chatbot that only follows fixed menu choices is usually:', ['A rule-based chatbot', 'A clustering model', 'A regression model', 'A computer-vision model'], 0, 'Rule-based chatbots follow predefined rules and decision trees.'),
        q('Which NLP component focuses on intended meaning in a real-world situation?', ['Lexical', 'Syntactic', 'Pragmatic', 'Numerical'], 2, 'Pragmatic analysis considers speaker intent, context and real-world knowledge.'),
        q('A chatbot’s buttons and message window are part of its:', ['Backend', 'Frontend', 'Training dataset', 'Centroid'], 1, 'The frontend is the interface through which the user interacts with the chatbot.')
      ],
      reward: 'The origin story: one day “Poha” started feeling oddly formal, so “Soha” took over. Flattened rice remained undefeated.'
    },
    {
      id: 'ai8', group: 'PART B · SUBJECT-SPECIFIC', unit: 'UNIT 08', title: 'AI Ethics & Values', short: 'Fair, explainable, robust, transparent and private AI.', minutes: 7, marks: '4 theory marks',
      overview: 'AI ethics applies moral principles to the design, development and use of AI. Learn the five pillars, sources of bias, ways to reduce bias, the role of policies and why human oversight matters.',
      keywords: ['Ethics', 'Explainability', 'Fairness', 'Robustness', 'Transparency', 'Privacy', 'Bias', 'AI Policy'],
      cards: [
        { front: 'What is AI ethics?', back: 'The moral principles and guidelines that shape how AI is designed, developed and deployed, so systems respect human values and rights and are fair, safe and responsible.' },
        { front: 'The five pillars of AI ethics', back: 'Explainability: people can understand why a model produced an outcome. Fairness: reduce bias and discrimination. Robustness: reliable performance across conditions. Transparency: openness about data, design and operation. Privacy: protect personal information and control over its use.' },
        { front: 'What is AI bias?', back: 'An unfair or systematically inaccurate outcome caused by flawed data, assumptions or model design. It can disadvantage some groups and reproduce existing social inequalities.' },
        { front: 'Three sources of bias', back: 'Training-data bias: groups are missing or poorly represented, or labels are flawed. Algorithmic bias: model design, weighting or coding creates unfair outcomes. Cognitive bias: human assumptions influence data selection or system design.' },
        { front: 'How can bias be mitigated?', back: 'Use diverse and representative data; detect and measure bias before deployment; design fair algorithms; make decisions more transparent/explainable; involve inclusive teams; monitor systems and retain meaningful human review.' },
        { front: 'Why do AI policies matter?', back: 'Policies set expectations for responsible design and use: accountability, safety, privacy, fairness, transparency, documentation, risk assessment and oversight. They give organisations a framework for decisions and correction.' },
        { front: 'Ethical decision-making activities', back: 'The Moral Machine explores difficult choices involving autonomous vehicles. Survival of the Best Fit explores selection and fairness. The point is to identify competing values, question assumptions and explain decisions—not assume one simple answer fits every situation.' }
      ],
      questions: [
        q('Which pillar asks whether people can understand how a model reached a decision?', ['Robustness', 'Explainability', 'Privacy', 'Clustering'], 1, 'Explainability concerns the ability to understand the factors and logic behind an outcome.'),
        q('A facial-recognition model was trained mostly on one demographic group. This is a risk of:', ['Training-data bias', 'Pragmatic analysis', 'Over-formatting', 'Data visualisation'], 0, 'An unrepresentative training dataset can cause lower performance or unfair results for underrepresented groups.'),
        q('A developer gives one group’s features unfairly high weight. This is most directly:', ['Algorithmic bias', 'Nominal data', 'Data integration', 'A primary survey'], 0, 'The model’s design or weighting creates the bias, so it is algorithmic bias.'),
        q('Which action is a bias-mitigation strategy?', ['Use less diverse data', 'Hide model decisions', 'Test outcomes across groups', 'Remove human review in every case'], 2, 'Checking performance across groups can reveal disparities before and after deployment.'),
        q('AI privacy is mainly about:', ['Making the model faster', 'Protecting personal information and control over it', 'Increasing the number of clusters', 'Changing the font'], 1, 'Privacy protects personal information and safeguards people from unwanted intrusion.'),
        q('A system gives consistently reliable results across changing conditions. This demonstrates:', ['Robustness', 'Sentiment', 'Nominal measurement', 'Ideation'], 0, 'Robustness is the ability to behave reliably under different conditions and environments.')
      ],
      reward: 'This is the “A Little Universe” page: not a quiz prize, just a reminder that the best things are often the tiny details someone remembers.'
    },
    {
      id: 'em1', group: 'PART A · EMPLOYABILITY', unit: 'UNIT A1', title: 'Communication Skills III', short: 'Listen, speak, write and understand clearly.', minutes: 3, marks: '2 marks',
      overview: 'Communication is a two-way process of giving and receiving information. The unit covers communication methods, barriers, listening, speaking, assertiveness, refusal skills and everyday writing/speaking.',
      keywords: ['Sender', 'Message', 'Channel', 'Receiver', 'Feedback', 'Verbal', 'Non-verbal', 'Assertive', '7Cs'],
      cards: [
        { front: 'The communication cycle', back: 'Sender forms a message → encodes it → sends through a channel → receiver decodes it → feedback returns. Communication is two-way; feedback checks whether the message was understood.' },
        { front: 'Types of communication', back: 'Verbal uses words (spoken or written). Non-verbal communicates through posture, gestures, facial expression, eye contact, space and tone. Visual communication uses signs, symbols, charts and images.' },
        { front: 'Communication barriers', back: 'Language differences, unclear messages, noise, poor listening, assumptions/perspectives, cultural differences and emotional state can distort a message. Active listening and clarification help.' },
        { front: 'Passive, aggressive and assertive styles', back: 'Passive: does not express needs clearly. Aggressive: disregards others. Assertive: expresses one’s needs and boundaries clearly and respectfully. Refusal skills mean saying “no” politely but firmly.' },
        { front: 'Writing and spoken basics', back: 'Parts of speech include noun, pronoun, verb, adjective, adverb, preposition, conjunction and interjection. A sentence expresses a complete thought. Use clear word order, suitable greetings, questions and adverbs of frequency (always, often, sometimes, rarely, never).' }
      ],
      questions: [
        q('Which element tells the sender whether the message was understood?', ['Noise', 'Feedback', 'Encoding only', 'Barrier'], 1, 'Feedback completes the communication cycle and helps confirm understanding.'),
        q('Respectfully saying “I cannot take that on today” is an example of:', ['Aggressive communication', 'Assertive communication', 'Passive communication', 'No communication'], 1, 'Assertiveness communicates a boundary clearly while respecting the other person.'),
        q('Posture, eye contact and gestures are examples of:', ['Written communication', 'Non-verbal communication', 'CSV data', 'Feedback forms only'], 1, 'Body language and facial expressions are non-verbal cues.')
      ]
    },
    {
      id: 'em2', group: 'PART A · EMPLOYABILITY', unit: 'UNIT A2', title: 'Self-Management Skills III', short: 'Know yourself, work with others and manage time.', minutes: 3, marks: '2 marks',
      overview: 'Self-management is the ability to understand and regulate yourself, stay motivated, work with others, set useful goals and use time effectively.',
      keywords: ['Strengths', 'Weaknesses', 'Grooming', 'Hygiene', 'Teamwork', 'Networking', 'Motivation', 'SMART', 'Time Management'],
      cards: [
        { front: 'Strength and weakness analysis', back: 'Identify what you do well and what needs improvement using evidence, feedback and self-reflection. Use strengths effectively and make a practical plan to improve weaknesses.' },
        { front: 'Grooming and personal hygiene', back: 'Grooming is presenting oneself neatly and appropriately. Hygiene protects health: regular bathing, clean clothes, handwashing, oral care, clean nails and safe habits. Remember CARE, WASH and AVOID principles.' },
        { front: 'Teamwork and networking', back: 'Teamwork needs shared goals, trust, cooperation, listening, role clarity and constructive feedback. Networking builds professional relationships and exchanges information, support and opportunities.' },
        { front: 'Self-motivation and SMART goals', back: 'Self-motivation means taking action without constant external pressure. SMART = Specific, Measurable, Achievable, Realistic/Relevant and Time-bound. Break long-term goals into manageable short-term steps.' },
        { front: 'Time management', back: 'Plan and prioritise tasks, estimate time, set deadlines, avoid procrastination and distractions, and review progress. Important/urgent priorities help decide what to do first.' }
      ],
      questions: [
        q('In SMART goals, “T” stands for:', ['Technical', 'Time-bound', 'Temporary', 'Team-based'], 1, 'A SMART goal has a clear time limit or deadline.'),
        q('Which practice best supports teamwork?', ['Withhold information', 'Clarify roles and listen to others', 'Avoid feedback', 'Compete against teammates'], 1, 'Good teamwork relies on communication, cooperation and clear responsibilities.'),
        q('Time management primarily means:', ['Doing every task at once', 'Planning and controlling how time is used', 'Never taking breaks', 'Ignoring deadlines'], 1, 'Time management involves planning, prioritising and using time deliberately.')
      ]
    },
    {
      id: 'em3', group: 'PART A · EMPLOYABILITY', unit: 'UNIT A3', title: 'ICT Skills III', short: 'Digital basics and word-processing workflows.', minutes: 3, marks: '2 marks',
      overview: 'ICT means Information and Communication Technology. The Class XI employability text focuses on basic ICT use and document work in LibreOffice Writer.',
      keywords: ['ICT', 'Hardware', 'Software', 'Writer', 'Save As', 'Formatting', 'Spell Check', 'Header', 'Footer', 'Track Changes'],
      cards: [
        { front: 'What is ICT?', back: 'Information and Communication Technology: digital tools and systems used to create, store, process, retrieve and exchange information. It includes devices, software, networks and the internet.' },
        { front: 'Writer: common document tasks', back: 'Create/open/close/save/print documents; use Save As for a new name or location; format fonts, size, alignment and spacing; use spelling/grammar tools; insert lists, tables, pictures and shapes.' },
        { front: 'Page tools and collaboration', back: 'Headers appear at the top; footers at the bottom; page numbers identify pages. Track Changes records edits so they can be reviewed and accepted or rejected. Keep file names and locations organised.' }
      ],
      questions: [
        q('Which feature records edits so another person can review them?', ['Track Changes', 'Page Colour', 'Zoom', 'Word Count'], 0, 'Track Changes marks insertions/deletions and supports review of edits.'),
        q('A header is normally placed:', ['At the top of a page', 'Only in the filename', 'At the bottom of a page', 'Inside a chart'], 0, 'A header appears in the top margin area; a footer appears at the bottom.'),
        q('Which command is appropriate to save a copy under a different name?', ['Close', 'Save As', 'Print Preview', 'Undo'], 1, 'Save As creates a copy with a new name, format or location.')
      ]
    },
    {
      id: 'em4', group: 'PART A · EMPLOYABILITY', unit: 'UNIT A4', title: 'Entrepreneurial Skills III', short: 'Turn an opportunity into a workable business idea.', minutes: 3, marks: '2 marks',
      overview: 'Entrepreneurship involves recognising an opportunity, organising resources and creating value by starting or running an enterprise. The unit covers values, attitude, ideas, markets and business planning.',
      keywords: ['Entrepreneur', 'Initiative', 'Innovation', 'Risk', 'Market', 'Customer', 'Business Plan', '4Ps'],
      cards: [
        { front: 'Who is an entrepreneur?', back: 'A person who identifies an opportunity, organises resources, takes calculated risks and creates or manages an enterprise to provide a product or service.' },
        { front: 'Values and attitudes of an entrepreneur', back: 'Initiative, creativity, confidence, perseverance, hard work, responsibility, adaptability, positive attitude and willingness to take calculated—not reckless—risks.' },
        { front: 'Where do business ideas come from?', back: 'Unmet customer needs, local problems, seasonal or event-based demand, personal interests, skills/vocation, new technology and improvements to existing products or services.' },
        { front: 'Understanding the market', back: 'Identify target customers, needs, competitors, demand, price expectations and trends. Use surveys, interviews and observation. Marketing’s 4Ps are Product, Price, Place and Promotion.' },
        { front: 'A business plan', back: 'A written plan describing the idea, product/service, customers and market, competitors, marketing, operations/resources, costs, revenue and finances. It guides decisions and helps communicate the plan.' }
      ],
      questions: [
        q('An entrepreneur should take:', ['Only reckless risks', 'Calculated risks', 'No responsibility', 'No decisions'], 1, 'Entrepreneurs assess uncertainty and take calculated risks rather than acting blindly.'),
        q('Which is one of the 4Ps of marketing?', ['Prototype', 'Promotion', 'Pragmatics', 'Privacy'], 1, 'The marketing mix is Product, Price, Place and Promotion.'),
        q('A student interviews potential customers before launching a service. The student is:', ['Doing market research', 'Clustering images', 'Writing a footer', 'Testing a neural network'], 0, 'Market research helps understand customer needs, demand and expectations.')
      ]
    },
    {
      id: 'em5', group: 'PART A · EMPLOYABILITY', unit: 'UNIT A5', title: 'Green Skills III', short: 'Sustainable development and the green economy.', minutes: 3, marks: '2 marks',
      overview: 'Green skills support sustainable social, economic and environmental outcomes. The unit explores sectors of a green economy, policies, stakeholders and agencies.',
      keywords: ['Green Economy', 'Sustainability', 'Renewable Energy', 'Green Jobs', 'Stakeholders', 'Policy', 'Resource Efficiency'],
      cards: [
        { front: 'What is a green economy?', back: 'An economy that improves human well-being and social equity while reducing environmental risks and ecological harm. It is low-carbon, resource-efficient and socially inclusive.' },
        { front: 'Green economy sectors', back: 'Renewable energy, sustainable agriculture, water management, waste reduction/recycling, green buildings, clean transport, forestry and ecosystem conservation.' },
        { front: 'Policies and stakeholders', back: 'Policies set goals and rules such as energy efficiency, pollution control and conservation. Stakeholders include government, businesses, workers, communities, consumers, NGOs and financial institutions.' },
        { front: 'Government and private agencies', back: 'Government bodies create policies, standards, incentives and public programmes. Private organisations invest, innovate, provide services and create green jobs. Both sectors can support sustainable development.' }
      ],
      questions: [
        q('A green economy aims to be:', ['High-carbon and wasteful', 'Low-carbon, resource-efficient and inclusive', 'Unconcerned with society', 'Dependent only on fossil fuels'], 1, 'A green economy supports well-being and equity while lowering environmental risks and resource waste.'),
        q('Which is a green-economy sector?', ['Renewable energy', 'Uncontrolled dumping', 'Single-use waste expansion', 'Deforestation'], 0, 'Renewable energy reduces reliance on polluting energy sources and is part of a green economy.'),
        q('Who can be a stakeholder in the green economy?', ['Only government', 'Only companies', 'Government, firms, workers and communities', 'Only consumers'], 2, 'Green transitions involve many stakeholders across public and private sectors and society.')
      ]
    }
  ];

  const bossQuestions = [
    q('Which data type is most likely to be represented as rows and columns in a relational table?', ['Structured', 'Unstructured', 'Audio-only', 'Unrecorded'], 0, 'Structured data follows a predefined schema and is commonly arranged in rows and columns.'),
    q('Which Python collection uses key-value pairs?', ['List', 'Tuple', 'Dictionary', 'String'], 2, 'A dictionary stores mappings from keys to values.'),
    q('In Design Thinking, which stage comes immediately after Define?', ['Test', 'Ideate', 'Empathise', 'Deploy'], 1, 'The sequence is Empathise, Define, Ideate, Prototype, Test.'),
    q('A matrix with 3 rows and 2 columns has order:', ['2 × 3', '3 × 2', '5 × 1', '6 × 6'], 1, 'Matrix order is written as number of rows × number of columns.'),
    q('Which statement about correlation is correct?', ['Correlation proves causation', 'Correlation measures association', 'Correlation is only for text', 'Correlation always equals zero'], 1, 'Correlation describes association between variables; it does not by itself prove cause and effect.'),
    q('Which NLP phase uses context and the speaker’s intended meaning?', ['Lexical', 'Pragmatic', 'Syntactic', 'CSV parsing'], 1, 'Pragmatic analysis interprets meaning in context and considers intent.'),
    q('Which AI ethics pillar concerns stable performance under changing conditions?', ['Privacy', 'Robustness', 'Fairness', 'Explainability'], 1, 'Robustness is reliable behaviour across conditions and environments.'),
    q('A polite but firm refusal is an example of:', ['Assertiveness', 'Aggression', 'Passivity', 'Avoidance'], 0, 'Assertive communication states a boundary respectfully.'),
    q('A goal such as “revise Unit 3 for 25 minutes before 8 pm” is strongest because it is:', ['Vague', 'SMART-oriented', 'Unmeasurable', 'Not time-bound'], 1, 'It specifies the task, a measurable duration and a deadline.'),
    q('What is the main purpose of market research?', ['To guess customer needs', 'To understand customers, demand and competitors', 'To format a document', 'To calculate standard deviation only'], 1, 'Market research reduces guesswork by gathering information about customers and the market.'),
    q('Which task is best suited to a histogram?', ['Comparing named categories', 'Showing a continuous value distribution', 'Showing a process flow', 'Showing a page header'], 1, 'A histogram shows frequencies across bins of continuous numerical data.'),
    q('Which practice best supports responsible AI?', ['Ignore bias reports', 'Use representative data and audit outcomes', 'Collect personal data without consent', 'Hide system limitations'], 1, 'Representative data and audits help identify and reduce unfair outcomes.')
  ];

  const allQuestions = modules.flatMap(m => m.questions.map(item => ({ ...item, sourceId: m.id, sourceTitle: m.title })));
  window.GAME_DATA = { modules, bossQuestions, allQuestions };
})();
