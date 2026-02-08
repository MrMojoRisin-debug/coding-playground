import streamlit as st

st.title("RAG Chat Demo")

# Initialize chat history
if "chat_history" not in st.session_state:
    st.session_state.chat_history = []

# User input
user_question = st.text_input("Ask a question:")

if user_question:
    # Run the RAG chain
    result = chain({"question": user_question, "chat_history": st.session_state.chat_history})
    answer = result["answer"]

    # Update chat history
    st.session_state.chat_history.append((user_question, answer))

    # Display conversation
    for q, a in st.session_state.chat_history:
        st.write(f"**Q:** {q}")
        st.write(f"**A:** {a}")